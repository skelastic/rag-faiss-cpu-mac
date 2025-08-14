import { useState } from "react";

export default function App() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadDocument = (file) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "http://localhost:8000/upload", true);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        setUploadProgress(Math.round((e.loaded / e.total) * 100));
      }
    };
    xhr.onloadstart = () => setUploading(true);
    xhr.onloadend = () => setUploading(false);

    const formData = new FormData();
    formData.append("file", file);
    xhr.send(formData);
  };

  const askQuestionStream = async () => {
    setAnswer("");
    setLoading(true);
    const res = await fetch("http://localhost:8000/query_stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      setAnswer((prev) => prev + decoder.decode(value, { stream: true }));
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 flex flex-col items-center p-8">
      <h1 className="text-4xl font-medium mb-6">Local RAG Assistant</h1>
      <p className="max-w-lg text-gray-600 mb-8 text-center">
        Upload your documents to teach the assistant, then ask questions and receive streamed answers.
      </p>

      <div className="w-full max-w-2xl space-y-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-2xl font-semibold mb-4">Upload Document</h2>
          <input
            type="file"
            onChange={(e) => uploadDocument(e.target.files[0])}
            className="w-full text-gray-700 border rounded p-2"
          />
          {uploading && (
            <div className="mt-4 bg-gray-200 h-2 rounded">
              <div
                className="bg-blue-500 h-2 rounded transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-2xl font-semibold mb-4">Ask a Question</h2>
          <textarea
            className="w-full h-32 border rounded p-3 mb-4"
            placeholder="Type your question..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <button
            onClick={askQuestionStream}
            disabled={loading}
            className={`px-6 py-2 rounded text-white ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Thinking..." : "Ask"}
          </button>
        </div>

        {answer && (
          <div className="bg-white rounded-lg shadow-sm p-6 whitespace-pre-wrap">
            <h3 className="text-2xl font-semibold mb-3">Answer</h3>
            <p className="text-gray-700">{answer}</p>
          </div>
        )}
      </div>
    </div>
  );
}
