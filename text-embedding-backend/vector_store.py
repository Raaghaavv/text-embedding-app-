import faiss
import numpy as np


class VectorStore:
    def __init__(self, dim: int):
        self.index = faiss.IndexFlatL2(dim)
        self.id_map = {}

    def add(self, id: str, vector: list[float]):
        vec_np = np.array([vector]).astype('float32')
        self.index.add(vec_np)
        self.id_map[self.index.ntotal - 1] = id

    def get_last_vector(self):
        if self.index.ntotal == 0:
            return None
        vec = self.index.reconstruct(self.index.ntotal - 1)
        return vec.tolist()
