import { useState } from "react";

export default function App() {
  const [text, setText] = useState("");
  const [embedding, setEmbedding] = useState<number[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const sendText = async () => {
    if (!text.trim()) {
      setErrorMsg("Please enter some text before generating embeddings.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setEmbedding(null);

    try {
      const response = await fetch("http://127.0.0.1:8000/submit_text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text.trim() }), // Matches backend's TextPayload
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Error ${response.status}: ${errText}`);
      }

      const data = await response.json();
      setEmbedding(data.embedding);
    } catch (error: any) {
      console.error("Error sending text:", error);
      setErrorMsg(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type something to generate embeddings..."
        rows={4}
        cols={50}
      />
      <br />

      <button onClick={sendText} disabled={!text.trim() || loading}>
        {loading ? "Generating..." : "Generate Embedding"}
      </button>

      {errorMsg && (
        <div style={{ color: "red", marginTop: "10px" }}>{errorMsg}</div>
      )}

      {embedding && (
        <div style={{ marginTop: "20px" }}>
          <h3>Embedding:</h3>
          <pre>{JSON.stringify(embedding, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
