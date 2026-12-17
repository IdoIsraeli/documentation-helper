"""HTTP API for the documentation helper.

Run from the project root:
    uv run uvicorn backEnd.api:app --reload --port 8000
"""

import logging
import os
from typing import List, Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backEnd.core import run_llm

logger = logging.getLogger(__name__)

app = FastAPI(title="LangChain Documentation Helper API")

# The Vite dev server runs on 5173 by default; override with a comma-separated FRONTEND_ORIGINS
origins = os.getenv("FRONTEND_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origins if o.strip()],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    history: List[ChatMessage] = Field(default_factory=list)


class Source(BaseModel):
    url: str
    snippet: str


class ChatResponse(BaseModel):
    answer: str
    covered: bool
    sources: List[Source]


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


# Plain `def` (not async): run_llm blocks, so FastAPI runs it in a worker thread.
@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest) -> ChatResponse:
    question = request.message.strip()
    if not question:
        raise HTTPException(status_code=422, detail="Message must not be empty.")

    try:
        result = run_llm(question, [m.model_dump() for m in request.history])
    except Exception:
        logger.exception("run_llm failed")
        raise HTTPException(status_code=502, detail="The assistant failed to answer. Try again.")

    # One source per docs page, in retrieval order
    sources: List[Source] = []
    seen = set()
    for doc in result["context"]:
        url = doc.metadata.get("source")
        if not url or url in seen:
            continue
        seen.add(url)
        sources.append(Source(url=url, snippet=doc.page_content[:300].strip()))

    return ChatResponse(answer=result["answer"], covered=result["covered"], sources=sources)
