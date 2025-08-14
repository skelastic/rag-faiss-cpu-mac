import { useState } from "react";

export default function SearchPanel() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  const handleSearch = () => {
    console.log("Searching for:", query);
    // TODO: fetch RAG results from backend
    setResults([
      {
        answer: "Amazon SageMaker Studio is an integrated development environment for ML.",
        sources: ["AWS_SageMaker_Whitepaper.pdf"]
      }
    ]);
  };

  return (
    <div className="card shadow-sm">
      <div className="card-header fw-bold">Search Documents</div>
      <div className="card-body">
        <div className="input-group mb-3">
          <input
            type="text"
            className="form-control"
            placeholder="Ask a question..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn btn-success" onClick={handleSearch}>
            Search
          </button>
        </div>
        <div>
          {results.map((res, idx) => (
            <div key={idx} className="mb-3 p-3 border rounded bg-light">
              <p>{res.answer}</p>
              <small className="text-muted">Sources: {res.sources.join(", ")}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}