# 🚀 Q&A Application with Document Analysis

A modern, full-stack Q&A application that combines document upload, RAG (Retrieval-Augmented Generation), and streaming responses with a sleek, modern UI inspired by Dasher.

![Application Screenshot](https://via.placeholder.com/800x400/1f2937/ffffff?text=Q%26A+Application)

## ✨ Features

- 📄 **Document Upload**: Support for PDF, TXT, DOC, DOCX, CSV, XLS, XLSX files
- 🧠 **RAG Pipeline**: Uses FAISS vector store with HuggingFace embeddings
- 💬 **Streaming Responses**: Real-time word-by-word response generation
- 🎨 **Modern UI**: Dark/light theme toggle with Dasher-inspired design
- 🔄 **Drag & Drop**: Intuitive file upload with visual feedback
- 📱 **Responsive**: Works seamlessly on desktop and mobile
- ⚡ **Fast**: Local LLM (GPT4All) for privacy and speed

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern, fast web framework for Python
- **LangChain** - Framework for developing LLM applications
- **FAISS** - Vector similarity search
- **GPT4All** - Local language model
- **HuggingFace Transformers** - Sentence embeddings

### Frontend
- **React 18** - Modern React with hooks
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icons

## 🚀 Quick Start

### Option 1: Automated Setup (Recommended)

1. **Extract the zip file**
2. **Run the setup script:**
   ```bash
   chmod +x start.sh
   ./start.sh
   ```

This automatically sets up everything and starts both servers!

### Option 2: Manual Setup

#### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

#### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create and activate virtual environment:**
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Download GPT4All model:**
   ```bash
   python setup_models.py
   ```

5. **Start the backend server:**
   ```bash
   uvicorn main:app --reload --port 8000
   ```

#### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

## 🌐 Access Points

Once running, you can access:

- **Frontend Application**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **Interactive API Docs**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health

## 📖 How to Use

### 1. Upload Documents
- Drag and drop files onto the upload area
- Or click "Choose Files" to select documents
- Supported formats: PDF, TXT, DOC, DOCX, CSV, XLS, XLSX
- Maximum file size: 10MB per file

### 2. Ask Questions
- Type your question in the input field
- Press Enter or click the send button
- Watch as the AI streams its response word by word
- Questions will be answered based on uploaded documents

### 3. Manage Documents
- View uploaded documents in the documents panel
- Remove documents by clicking the X button
- Documents are automatically indexed for search

## 🔧 Configuration

### Backend Configuration

Key settings in `backend/main.py`:

```python
MODEL_PATH = "/tmp/models/gpt4all-falcon-newbpe-q4_0.gguf"
INDEX_PATH = "/tmp/faiss_index"
DOCS_PATH = "/tmp/uploads"
```

### Frontend Configuration

Update API endpoint in `frontend/src/App.jsx`:

```javascript
const response = await fetch('http://localhost:8000/query_stream', {
  // ... configuration
});
```

## 📁 Project Structure

```
qa-app/
├── backend/
│   ├── main.py                 # FastAPI application
│   ├── requirements.txt        # Python dependencies
│   └── setup_models.py         # Model download script
├── frontend/
│   ├── package.json           # Node.js configuration
│   ├── vite.config.js         # Vite configuration
│   ├── index.html             # HTML entry point
│   ├── src/
│   │   ├── App.jsx            # Main React component
│   │   ├── main.jsx           # React entry point
│   │   └── index.css          # Tailwind CSS imports
│   ├── tailwind.config.js     # Tailwind configuration
│   └── postcss.config.js      # PostCSS configuration
├── README.md                  # This file
└── start.sh                   # Quick start script
```

## 🐛 Troubleshooting

### Common Issues

1. **Backend won't start**
   - Check if Python 3.8+ is installed: `python3 --version`
   - Ensure virtual environment is activated
   - Install dependencies: `pip install -r requirements.txt`

2. **Frontend won't start**
   - Check if Node.js 16+ is installed: `node --version`
   - Install dependencies: `npm install`
   - Clear cache: `npm run dev -- --force`

3. **Model not found**
   - Run the model setup script: `python setup_models.py`
   - Ensure internet connection for model download
   - Check available disk space (model is ~4GB)

4. **Port conflicts**
   - Backend (8000): Change port in `uvicorn main:app --port XXXX`
   - Frontend (5173): Change port in `vite.config.js`

5. **CORS errors**
   - Ensure backend is running on http://localhost:8000
   - Check CORS middleware configuration in `main.py`

### Performance Tips

- **GPU Acceleration**: If you have a compatible GPU, install CUDA/Metal versions of dependencies
- **Memory**: Ensure at least 8GB RAM for optimal performance
- **Storage**: The vector index grows with uploaded documents

## 🔒 Security Notes

- This application runs locally for privacy
- Documents are stored in `/tmp/uploads` (cleared on restart)
- No data is sent to external APIs
- Vector embeddings are computed locally

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

If you encounter any issues:

1. Check the troubleshooting section above
2. Review the console logs for error messages
3. Ensure all prerequisites are installed correctly
4. Check that both servers are running properly

## 🎯 Future Enhancements

- [ ] Support for more document formats
- [ ] Conversation history persistence
- [ ] Multiple language support
- [ ] Advanced RAG configurations
- [ ] Cloud deployment options
- [ ] User authentication
- [ ] Document collaboration features

---

**Made with ❤️ using React, FastAPI, and GPT4All**