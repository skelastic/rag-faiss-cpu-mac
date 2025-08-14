export default function Sidebar() {
  return (
    <div>
      <div className="p-3 border-bottom">
        <h5 className="fw-bold">Borex RAG</h5>
      </div>
      <ul className="nav flex-column nav-pills p-3">
        <li className="nav-item">
          <a className="nav-link active" href="#">Documents</a>
        </li>
        <li className="nav-item">
          <a className="nav-link" href="#">Search</a>
        </li>
        <li className="nav-item">
          <a className="nav-link" href="#">Settings</a>
        </li>
      </ul>
      <div className="list-group list-group-flush">
        {/* Example document list */}
        <a href="#" className="list-group-item list-group-item-action">
          AWS SageMaker Whitepaper.pdf
        </a>
      </div>
    </div>
  );
}