import os
import shutil
from pathlib import Path
import requests

from pydantic import BaseModel
from langchain_community.vectorstores import FAISS
from langchain_community.document_loaders import TextLoader, PyPDFLoader
from langchain.text_splitter import CharacterTextSplitter, RecursiveCharacterTextSplitter
from langchain_community.llms import GPT4All
from langchain_community.llms import Ollama

from langchain_core.runnables import Runnable
from langchain.chains import RetrievalQA

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

app = FastAPI(title="Q&A RAG API", description="Document-based Q&A with streaming responses")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from langchain_huggingface import HuggingFaceEmbeddings

# Initialize embedding model
print("Loading embedding model...")
embedding_model = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

# Initialize LLM
print("Loading LLM...")
MODEL_PATH = "/tmp/models/gpt4all-falcon-newbpe-q4_0.gguf"
if not os.path.exists(MODEL_PATH):
    print(f"Model not found at {MODEL_PATH}. Please run setup_models.py first.")
    # Fallback to default model path
    MODEL_PATH = "gpt4all-falcon-newbpe-q4_0.gguf"

try:
    llm = GPT4All(model=MODEL_PATH, verbose=False)
    print("✅ LLM loaded successfully")
except Exception as e:
    print(f"❌ Error loading LLM: {e}")
    print("Please ensure the GPT4All model is downloaded. Run setup_models.py")
    raise

print(f"LLM is Runnable: {isinstance(llm, Runnable)}")

# Vector store setup
INDEX_PATH = "/tmp/faiss_index"
DOCS_PATH = "/tmp/uploads"

# Create directories if they don't exist
os.makedirs(INDEX_PATH, exist_ok=True)
os.makedirs(DOCS_PATH, exist_ok=True)

print(f"Index path: {INDEX_PATH}")
print(f"Upload path: {DOCS_PATH}")

# Initialize or load vector store
if os.path.exists(os.path.join(INDEX_PATH, "index.faiss")):
    print("Loading existing FAISS index...")
    vectorstore = FAISS.load_local(INDEX_PATH, embeddings=embedding_model, allow_dangerous_deserialization=True)
else:
    print("Creating new FAISS index...")
    vectorstore = FAISS.from_texts(["Initial index"], embedding=embedding_model)
    vectorstore.save_local(INDEX_PATH)

retriever = vectorstore.as_retriever()
qa_chain = RetrievalQA.from_chain_type(llm=llm, retriever=retriever, return_source_documents=True)

class Query(BaseModel):
    question: str

def load_documents():
    """Load all documents from the uploads directory"""
    documents = []

    if not os.path.exists(DOCS_PATH):
        print(f"Upload directory {DOCS_PATH} does not exist")
        return documents

    for filename in os.listdir(DOCS_PATH):
        filepath = os.path.join(DOCS_PATH, filename)

        if not os.path.isfile(filepath):
            continue

        # Handle PDFs
        if filename.lower().endswith(".pdf"):
            try:
                loader = PyPDFLoader(filepath)
                docs = loader.load()
                documents.extend(docs)
                print(f"✅ Loaded PDF: {filename}")
            except Exception as e:
                print(f"❌ Error loading PDF {filename}: {e}")

        # Handle text files with safe encoding
        elif filename.lower().endswith(".txt"):
            try:
                loader = TextLoader(filepath, encoding="utf-8")
                docs = loader.load()
                documents.extend(docs)
                print(f"✅ Loaded text file: {filename}")
            except UnicodeDecodeError:
                print(f"UTF-8 failed for {filename}, retrying with latin-1")
                try:
                    loader = TextLoader(filepath, encoding="latin-1")
                    docs = loader.load()
                    documents.extend(docs)
                    print(f"✅ Loaded text file with latin-1: {filename}")
                except Exception as e:
                    print(f"❌ Error loading text file {filename}: {e}")

        else:
            print(f"⚠️ Skipping unsupported file: {filename}")

    # Split into chunks
    if documents:
        text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
        split_docs = text_splitter.split_documents(documents)
        print(f"✅ Split {len(documents)} documents into {len(split_docs)} chunks")
        return split_docs

    return documents

@app.get("/")
async def root():
    return {"message": "Q&A RAG API is running!", "docs": "/docs"}

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "model_loaded": llm is not None,
        "vectorstore_loaded": vectorstore is not None,
        "upload_path": DOCS_PATH,
        "index_path": INDEX_PATH
    }

@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    """Upload and process a document"""
    try:
        # Validate file type
        allowed_types = [
            'application/pdf',
            'text/plain',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ]

        if file.content_type not in allowed_types:
            raise HTTPException(status_code=400, detail=f"Unsupported file type: {file.content_type}")

        # Save uploaded file to DOCS_PATH
        save_path = Path(DOCS_PATH) / file.filename
        with open(save_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        print(f"✅ File saved: {save_path}")

        # Re-load all documents into vectorstore
        documents = load_documents()
        if documents:
            # Update vectorstore with new documents
            vectorstore.add_documents(documents)
            vectorstore.save_local(INDEX_PATH)
            print(f"✅ {len(documents)} document chunks added to vectorstore")

        return {
            "status": "success",
            "filename": file.filename,
            "chunks_added": len(documents)
        }

    except Exception as e:
        print(f"❌ Error processing upload: {e}")
        raise HTTPException(status_code=500, detail=f"Error processing upload: {str(e)}")

@app.post("/query")
async def query_rag(q: Query):
    """Query the RAG system (non-streaming)"""
    try:
        result = qa_chain.invoke({"query": q.question})
        return {
            "question": q.question,
            "answer": result["result"],
            "source_documents": [doc.page_content for doc in result.get("source_documents", [])]
        }
    except Exception as e:
        print(f"❌ Error processing query: {e}")
        raise HTTPException(status_code=500, detail=f"Error processing query: {str(e)}")

@app.post("/query_stream")
async def query_rag_stream(q: Query):
    """Query the RAG system with streaming response"""
    def generate():
        try:
            result = qa_chain.invoke({"query": q.question})
            response_text = result["result"]

            # Stream word by word
            words = response_text.split()
            for word in words:
                yield f"{word} "

        except Exception as e:
            yield f"Error: {str(e)}"

    return StreamingResponse(generate(), media_type="text/plain")

@app.get("/documents")
async def list_documents():
    """List all uploaded documents"""
    documents = []
    if os.path.exists(DOCS_PATH):
        for filename in os.listdir(DOCS_PATH):
            filepath = os.path.join(DOCS_PATH, filename)
            if os.path.isfile(filepath):
                stat = os.stat(filepath)
                documents.append({
                    "filename": filename,
                    "size": stat.st_size,
                    "modified": stat.st_mtime
                })

    return {"documents": documents, "count": len(documents)}

if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting Q&A RAG API server...")
    uvicorn.run(app, host="0.0.0.0", port=8000)