import os
from typing import Any, Dict, List, Optional

from dotenv import load_dotenv
from langchain.agents import create_agent
from langchain.agents.structured_output import ToolStrategy
from langchain.chat_models import init_chat_model
from langchain.messages import ToolMessage
from langchain.tools import tool
from langchain_pinecone import PineconeVectorStore
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from pydantic import BaseModel, Field

load_dotenv()

# Initialize embeddings (same as ingestion.py)
embeddings = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-001")

#Initialize vector store
vectorstore = PineconeVectorStore(
    index_name="langchain-docs", embedding=embeddings
)
# Initialize chat model
model = init_chat_model("gemini-3.5-flash-lite", model_provider="google_genai", timeout=60)


class DocsAnswer(BaseModel):
    """The final answer to the user's question."""

    answer: str = Field(description="The answer in Markdown, citing the docs pages used.")
    covered: bool = Field(
        description="True if the retrieved documentation answers the question; "
        "False if the docs do not cover it and the answer says so."
    )


@tool(response_format="content_and_artifact")
def retrieve_context(query: str):
    """Retrieve relevant documentation to help answer user queries about LangChain."""
    # Retrieve top 4 most similar documents
    retrieved_docs = vectorstore.as_retriever().invoke(query, k=4)
    
    # Serialize documents for the model
    serialized = "\n\n".join(
        (f"Source: {doc.metadata.get('source', 'Unknown')}\n\nContent: {doc.page_content}")
        for doc in retrieved_docs
    )
    
    # Return both serialized content and raw documents
    return serialized, retrieved_docs


def run_llm(query: str, chat_history: Optional[List[Dict[str, str]]] = None) -> Dict[str, Any]:
    """
    Run the RAG pipeline to answer a query using retrieved documentation.
    
    Args:
        query: The user's question
        chat_history: Earlier turns, oldest first, as {"role": "user"|"assistant", "content": str}
        
    Returns:
        Dictionary containing:
            - answer: The generated answer
            - covered: Whether the retrieved docs answer the question
            - context: List of retrieved documents
    """
    # Create the agent with retrieval tool
    system_prompt = (
        "You are a helpful AI assistant that answers questions about LangChain documentation. "
        "You have access to a tool that retrieves relevant documentation. "
        "Use the tool to find relevant information before answering questions. "
        "Base every answer on the retrieved documentation. "
        "Do not add a list of sources or links at the end: the app shows the retrieved pages next to your answer. "
        "If you cannot find the answer in the retrieved documentation, say so, "
        "and set covered to false."
    )
    
    agent = create_agent(
        model,
        tools=[retrieve_context],
        system_prompt=system_prompt,
        response_format=ToolStrategy(DocsAnswer),
    )
    
    # Build messages list
    messages = [*(chat_history or []), {"role": "user", "content": query}]
    
    # Invoke the agent
    response = agent.invoke({"messages": messages})
    
    # The agent finishes by filling in DocsAnswer
    structured: DocsAnswer = response["structured_response"]
    
    # Extract context documents from ToolMessage artifacts
    context_docs = []
    # Only look at messages from this turn, not the replayed history
    for message in response["messages"][len(messages):]:
        # Check if this is a ToolMessage with artifact
        if isinstance(message, ToolMessage) and hasattr(message, "artifact"):
            # The artifact should contain the list of Document objects
            if isinstance(message.artifact, list):
                context_docs.extend(message.artifact)
    
    return {
        "answer": structured.answer,
        "covered": structured.covered,
        "context": context_docs
    }

if __name__ == '__main__':
    result = run_llm(query="what are deep agents?")
    print(result["answer"])