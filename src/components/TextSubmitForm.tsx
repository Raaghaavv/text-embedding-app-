import { useState } from "react";
import axios from "axios";
import type { EmbeddingResponse } from "../types";

const TextSubmitForm = () => {
  const [text, setText] = useState<string>("");
  const [embedding, setEmbedding] = useState<EmbeddingResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await axios.post<EmbeddingResponse>(
        "http://localhost:8000/submit_text",
        { content: text }
      );
      setEmbedding(res.data);
    } catch (err) {
      setError("Failed to fetch embedding.");
      console.error(err);
    }

    setLoading(false);
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <textarea
          rows={6}
          style={{ width: "100%" }}
          placeholder="Enter text"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" disabled={loading} style={{ marginTop: "10px" }}>
          {loading ? "Processing..." : "Submit"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {embedding && (
        <div style={{ marginTop: "1rem" }}>
          <h2>Embedding</h2>
          <p>ID: {embedding.id}</p>
          <pre>
            {JSON.stringify(embedding.embedding.slice(0, 10), null, 2)} ...
          </pre>
        </div>
      )}
    </div>
  );
};

export default TextSubmitForm;
