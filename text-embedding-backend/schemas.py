from pydantic import BaseModel
from typing import List


class TextInput(BaseModel):
    content: str


class EmbeddingResponse(BaseModel):
    id: str
    embedding: List[float]
