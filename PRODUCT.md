# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primarily the builder (a solo developer) using it while learning and building with LangChain. They come to it with a concrete question about the LangChain Python docs while they work, and want an answer they can check against the source.

## Product Purpose

LangChain Documentation Helper is a chat assistant that answers questions about the LangChain Python documentation using retrieval-augmented generation (RAG). It exists to make the docs faster to query than browsing, without losing traceability to the source. Success means it answers correctly, shows exactly which docs pages it used, and says plainly when the docs don't cover the question.

## Positioning

Answers come only from an indexed copy of the official LangChain Python docs, gathered from `docs.langchain.com/llms.txt` and limited to `/oss/python/` pages, and every answer comes with the documents it was built from. It is a docs-faithful helper, not a general coding chatbot.

## Operating Context

- Used alongside an editor while writing LangChain code; questions are often about APIs, concepts (for example "what are deep agents?"), and how-tos.
- Ingestion is offline: `ingestion.py` finds doc URLs through llms.txt, extracts them with Tavily, chunks them, embeds them with Gemini (`gemini-embedding-001`) and stores them in the Pinecone index `langchain-docs`.
- Query time: `backEnd/core.py` `run_llm(query)` runs a LangChain agent (Gemini `gemini-3.5-flash-lite`) with a `retrieve_context` tool (top 4 docs). It returns `{answer, context}`, where `context` is the list of retrieved documents with `metadata.source` URLs.

## Capabilities and Constraints

- **UI:** React + Vite + TypeScript in `frontEnd/` (currently the unmodified Vite starter). It will talk to the Python backend through an API. Streamlit, which `pyproject.toml` lists, is not the UI.
- **Backend:** Python 3.13 with LangChain, Gemini (LLM and embeddings), Pinecone and Tavily (ingestion).
- **Required behaviours:**
  - Every answer shows its cited sources (docs page links taken from the retrieved documents).
  - Conversation with history and follow-up questions, not one question and one answer.
  - When the retrieved docs don't cover a question, it says so instead of guessing.
- **API:** FastAPI in `backEnd/api.py`. `POST /api/chat` takes `{message, history: [{role, content}]}` and returns `{answer, sources: [{url, snippet}]}`. The client sends the history; the server stores no sessions. `GET /api/health` checks the server is up.
- **Open decisions:** whether answers should stream in as they're generated.
- **Scope:** only LangChain Python docs; JS docs are excluded.

## Evidence on Hand

- No users, testimonials, metrics or benchmarks yet. Don't invent any.
- Real content: the LangChain Python docs corpus in Pinecone; example query "what are deep agents?".

## Product Principles

1. **Traceable over fluent:** an answer without its sources is incomplete.
2. **Honest about gaps:** "the docs don't cover this" is a valid, first-class answer.
3. **Stay in the flow of building:** fast to ask, quick to scan, easy to follow up.
4. **Docs-faithful:** reflect the official docs; don't speculate past them.
