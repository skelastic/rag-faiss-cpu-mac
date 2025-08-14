#!/bin/bash

echo "🚀 Q&A Application Setup & Launch Script"
echo "========================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check prerequisites
echo "Checking prerequisites..."

if ! command_exists python3; then
    print_error "Python 3 is not installed. Please install Python 3.8+ first."
    exit 1
fi

if ! command_exists node; then
    print_error "Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

if ! command_exists npm; then
    print_error "npm is not installed. Please install npm first."
    exit 1
fi

print_status "All prerequisites found"

# Setup backend
echo ""
echo "Setting up backend..."
cd backend/

pwd

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    print_info "Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
print_info "Activating virtual environment..."
source venv/bin/activate

# Install Python dependencies
print_info "Installing Python dependencies..."
pip install -r requirements.txt

# Download models if needed
if [ ! -f "/tmp/models/gpt4all-falcon-newbpe-q4_0.gguf" ]; then
    print_info "Downloading GPT4All model (this may take a while)..."
    python setup_models.py
else
    print_status "GPT4All model already exists"
fi

cd app/
# Start backend server in background
print_info "Starting backend server..."
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
print_status "Backend server started (PID: $BACKEND_PID)"

# Setup frontend
echo ""
echo "Setting up frontend..."
cd ../../frontend

# Install Node.js dependencies
print_info "Installing Node.js dependencies..."
npm install

# Start frontend server
print_info "Starting frontend server..."
npm run dev &
FRONTEND_PID=$!
print_status "Frontend server started (PID: $FRONTEND_PID)"

# Wait a moment for servers to start
sleep 3

echo ""
print_status "🎉 Application is now running!"
echo ""
echo "📱 Frontend: http://localhost:5173"
echo "🔧 Backend API: http://localhost:8000"
echo "📚 API Docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop both servers"

# Function to cleanup on exit
cleanup() {
    echo ""
    print_info "Shutting down servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    print_status "Servers stopped"
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup INT TERM

# Wait for user to stop
wait