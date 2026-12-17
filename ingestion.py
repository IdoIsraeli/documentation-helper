import asyncio
import os
import ssl
import re
import requests
from typing import Any, Dict, List

import certifi
from dotenv import load_dotenv
from langchain_chroma import Chroma
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_pinecone import PineconeVectorStore
from langchain_tavily import TavilyCrawl, TavilyExtract, TavilyMap

from logger import (Colors, log_error, log_header, log_info, log_success,
                    log_warning)

load_dotenv()

LLMS_TXT = "https://docs.langchain.com/llms.txt"



# Configure SSL context to use certifi certificates
ssl_context = ssl.create_default_context(cafile=certifi.where())
os.environ["SSL_CERT_FILE"] = certifi.where()
os.environ["REQUESTS_CA_BUNDLE"] = certifi.where()

embeddings = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-001")

vectorstore = PineconeVectorStore(index_name="langchain-docs", embedding=embeddings)
tavily_extract = TavilyExtract()
tavily_map = TavilyMap(max_depth=5, max_bredth=20, max_pages=1000)
tavily_crawl = TavilyCrawl()

def get_documentation_urls() -> List[str]:
    """Find every LangChain Python docs page through the site's llms.txt."""
    llms_txt = requests.get(LLMS_TXT, timeout=30).text
    python_line = next(line for line in llms_txt.splitlines() if "Build / Python" in line)
    python_index = re.search(r"\((https://\S+?\.txt)\)", python_line).group(1)
    index = requests.get(python_index, timeout=30).text
    urls = re.findall(r"\((https://docs\.langchain\.com/\S+?\.md)\)", index)
    return [url for url in urls if "/oss/python/" in url]

def chunk_urls(urls: List[str], chunk_size: int = 20) -> List[List[str]]:
    """Split the URLs into batches for TavilyExtract."""
    return [urls[i : i + chunk_size] for i in range(0, len(urls), chunk_size)]


async def extract_batch(urls: List[str], batch_num: int) -> List[Dict[str, Any]]:
    """Extract one batch of URLs with TavilyExtract."""
    log_info(f"🔄 TavilyExtract: Processing batch {batch_num} with {len(urls)} URLs")
    response = await tavily_extract.ainvoke(input={"urls": urls})
    results = response.get("results", [])
    log_success(f"TavilyExtract: Completed batch {batch_num} - {len(results)} pages")
    return results


async def async_extract(url_batches: List[List[str]]) -> List[Document]:
    """Extract all batches concurrently and turn each page into a LangChain Document."""
    log_header("DOCUMENT EXTRACTION PHASE")
    tasks = [extract_batch(batch, i + 1) for i, batch in enumerate(url_batches)]
    results = await asyncio.gather(*tasks, return_exceptions=True)

    all_docs = []
    for batch_num, batch_results in enumerate(results, start=1):
        if isinstance(batch_results, Exception):
            log_error(f"TavilyExtract: Batch {batch_num} failed - {batch_results}")
            continue
        for result in batch_results:
            if not result.get("raw_content"):
                log_warning(f"TavilyExtract: Skipping {result.get('url')} - no content")
                continue
            all_docs.append(
                Document(
                    page_content=result["raw_content"],
                    metadata={"source": result["url"]},
                )
            )
    log_success(f"TavilyExtract: Extracted {len(all_docs)} documents")
    return all_docs


# Gemini free tier: 30,000 embedding tokens per minute. Stay a bit under it.
TOKENS_PER_MINUTE = 27_000
MAX_RETRIES = 5


def estimate_tokens(batch: List[Document]) -> int:
    """Rough token count: these docs average about 3.5 characters per token."""
    return int(sum(len(doc.page_content) for doc in batch) / 3.5)


def retry_delay_seconds(error: Exception) -> float | None:
    """If the error is a rate limit (429), return how long Gemini asks us to wait."""
    message = str(error)
    if "429" not in message and "RESOURCE_EXHAUSTED" not in message:
        return None  # not a rate limit: retrying won't help
    match = re.search(r"retry in ([\d.]+)s", message)
    return float(match.group(1)) + 1 if match else 60


async def index_documents_async(documents: List[Document], batch_size: int = 5) -> int:
    """Add documents to the vector store one small batch at a time, staying
    under Gemini's tokens-per-minute limit. Returns how many batches succeeded."""
    log_header("VECTOR STORAGE PHASE")
    log_info(
        f"📚 VectorStore Indexing: Preparing to add {len(documents)} documents to vector store",
        Colors.DARKCYAN,
    )

    batches = [
        documents[i : i + batch_size] for i in range(0, len(documents), batch_size)
    ]
    total_tokens = estimate_tokens(documents)
    log_info(
        f"📦 VectorStore Indexing: {len(batches)} batches of up to {batch_size} documents, "
        f"~{total_tokens:,} tokens (at least ~{total_tokens // TOKENS_PER_MINUTE + 1} min on the free tier)"
    )

    loop = asyncio.get_running_loop()
    window_start = loop.time()
    tokens_in_window = 0
    successful = 0

    for batch_num, batch in enumerate(batches, start=1):
        batch_tokens = estimate_tokens(batch)

        # Proactive throttle: if this batch would go over the per-minute budget, wait for a new minute
        if tokens_in_window and tokens_in_window + batch_tokens > TOKENS_PER_MINUTE:
            wait = 60 - (loop.time() - window_start)
            if wait > 0:
                log_info(f"⏳ VectorStore Indexing: Waiting {wait:.0f}s for the rate limit window")
                await asyncio.sleep(wait)
            window_start = loop.time()
            tokens_in_window = 0

        for attempt in range(1, MAX_RETRIES + 1):
            try:
                await asyncio.to_thread(vectorstore.add_documents, batch)
                tokens_in_window += batch_tokens
                successful += 1
                log_success(
                    f"VectorStore Indexing: Added batch {batch_num}/{len(batches)} ({len(batch)} documents)"
                )
                break
            except Exception as e:
                delay = retry_delay_seconds(e)
                if delay is None or attempt == MAX_RETRIES:
                    log_error(f"VectorStore Indexing: Failed to add batch {batch_num} - {e}")
                    break
                log_warning(
                    f"VectorStore Indexing: Rate limited on batch {batch_num}, "
                    f"retrying in {delay:.0f}s (attempt {attempt}/{MAX_RETRIES})"
                )
                await asyncio.sleep(delay)
                window_start = loop.time()
                tokens_in_window = 0

    if successful == len(batches):
        log_success(
            f"VectorStore Indexing: All batches processed successfully! ({successful}/{len(batches)})"
        )
    else:
        log_warning(
            f"VectorStore Indexing: Processed {successful}/{len(batches)} batches successfully"
        )
    return successful


async def main():
    """Main async function to orchestrate the entire process."""
    log_header("DOCUMENTATION INGESTION PIPELINE")

    log_info(f"📄 llms.txt: Reading the documentation index from {LLMS_TXT}", Colors.PURPLE)
    urls = get_documentation_urls()
    log_success(f"llms.txt: Found {len(urls)} documentation pages")

    url_batches = chunk_urls(urls, chunk_size=20)
    all_docs = await async_extract(url_batches)

    # Split documents into chunks
    log_header("DOCUMENT CHUNKING PHASE")
    log_info(
        f"✂️  Text Splitter: Processing {len(all_docs)} documents with 4000 chunk size and 200 overlap",
        Colors.YELLOW,
    )
    text_splitter = RecursiveCharacterTextSplitter(chunk_size=4000, chunk_overlap=200)
    splitted_docs = text_splitter.split_documents(all_docs)
    log_success(
        f"Text Splitter: Created {len(splitted_docs)} chunks from {len(all_docs)} documents"
    )

    # Add documents to the vector store, throttled to stay under Gemini's rate limit
    batch_size = 5
    successful = await index_documents_async(splitted_docs, batch_size=batch_size)
    total_batches = -(-len(splitted_docs) // batch_size)  # round up

    log_header("PIPELINE COMPLETE")
    if successful == total_batches:
        log_success("🎉 Documentation ingestion pipeline finished successfully!")
    else:
        log_warning(f"Pipeline finished with failures: {successful}/{total_batches} batches stored")
    log_info("📊 Summary:", Colors.BOLD)
    log_info(f"   • URLs found: {len(urls)}")
    log_info(f"   • Documents extracted: {len(all_docs)}")
    log_info(f"   • Chunks created: {len(splitted_docs)}")


if __name__ == "__main__":
    asyncio.run(main())