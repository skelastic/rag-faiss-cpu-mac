import { useState } from "react";

export default function DocumentPanel() {
  const [file, setFile] = useState(null);

  const handleUpload = () => {
    console.log("Uploading file:", file);
    // TODO: POST to backend /upload
  };

  return (
    <div className="card shadow-sm">
      <div className="card-header fw-bold">Upload Document</div>
      <div className="card-body">
        <input
          type="file"
          className="form-control mb-3"
          onChange={(e) => setFile(e.target.files[0])}
        />
        <button
          className="btn btn-primary"
          onClick={handleUpload}
          disabled={!file}
        >
          Upload
        </button>
      </div>
    </div>
  );
}