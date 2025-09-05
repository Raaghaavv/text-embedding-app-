from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
from database import SessionLocal, engine
from models import Base, TextEntry
from schemas import TextInput, EmbeddingResponse
from vector_store import VectorStore
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI

import os
import openai


class TextInput(BaseModel):
    content: str


# Load API Key
load_dotenv()
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# DB setup
Base.metadata.create_all(bind=engine)

app = FastAPI()
vector_store = VectorStore(dim=1536)  # OpenAI embedding dimension


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # safer than "*"
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"status": "ok", "message": "Backend is running!"}


# Dependency to get DB session


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.post("/submit_text", response_model=EmbeddingResponse)
async def submit_text(payload: TextInput, db: Session = Depends(get_db)):
    # 1. Store in SQL
    entry = TextEntry(content=payload.content)
    db.add(entry)
    db.commit()
    db.refresh(entry)

    # 2. Generate Embedding

    embedding_response = client.embeddings.create(
        model="text-embedding-ada-002",
        input=payload.content
    )

    embedding = embedding_response.data[0].embedding

    # 3. Store in Vector DB
    vector_store.add(str(entry.id), embedding)

    return EmbeddingResponse(id=str(entry.id), embedding=embedding)
