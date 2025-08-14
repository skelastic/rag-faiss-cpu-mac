import { useState } from 'react';
import { Send, MessageCircle, Lightbulb, Moon, Sun, Upload, File, X, AlertCircle } from 'lucide-react';

export default function QAApp() {
  const [question, setQuestion] = useState('');
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [streamingResponse, setStreamingResponse] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  const handleFileUpload = async (files) => {
    const fileArray = Array.from(files);
    const validFiles = fileArray.filter(file => {
      // Accept common document formats
      const validTypes = [
        'application/pdf',
        'text/plain',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/csv',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ];
      return validTypes.includes(file.type) && file.size <= 10 * 1024 * 1024; // 10MB limit
    });

    // Upload files to backend
    for (const file of validFiles) {
      try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('http://localhost:8000/upload', {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          console.log(`File ${file.name} uploaded successfully`);
        } else {
          console.error(`Failed to upload ${file.name}`);
        }
      } catch (error) {
        console.error(`Error uploading ${file.name}:`, error);
      }
    }

    const newFiles = validFiles.map(file => ({
      id: Date.now() + Math.random(),
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      uploadTime: new Date().toLocaleTimeString()
    }));

    setUploadedFiles(prev => [...prev, ...newFiles]);

    // Add upload confirmation to conversation
    if (newFiles.length > 0) {
      const uploadEntry = {
        id: Date.now(),
        type: 'system',
        content: `📁 Uploaded ${newFiles.length} document${newFiles.length > 1 ? 's' : ''}: ${newFiles.map(f => f.name).join(', ')}`,
        timestamp: new Date().toLocaleTimeString()
      };
      setConversations(prev => [...prev, uploadEntry]);
    }
  };

  const removeFile = (fileId) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    handleFileUpload(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    const newQuestion = question.trim();
    setQuestion('');
    setIsLoading(true);
    setIsStreaming(true);
    setStreamingResponse('');

    // Add question to conversations
    const questionEntry = {
      id: Date.now(),
      type: 'question',
      content: newQuestion,
      timestamp: new Date().toLocaleTimeString()
    };

    setConversations(prev => [...prev, questionEntry]);

    // Create placeholder for streaming answer
    const answerEntry = {
      id: Date.now() + 1,
      type: 'answer',
      content: '',
      timestamp: new Date().toLocaleTimeString(),
      isStreaming: true
    };

    setConversations(prev => [...prev, answerEntry]);

    try {
      // Stream response from backend
      const response = await fetch('http://localhost:8000/query_stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: newQuestion })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullResponse = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        fullResponse += chunk;

        // Update the streaming response
        setStreamingResponse(fullResponse);

        // Update the conversation with the current response
        setConversations(prev =>
          prev.map(item =>
            item.id === answerEntry.id
              ? { ...item, content: fullResponse }
              : item
          )
        );
      }

      // Mark streaming as complete
      setConversations(prev =>
        prev.map(item =>
          item.id === answerEntry.id
            ? { ...item, content: fullResponse, isStreaming: false }
            : item
        )
      );

    } catch (error) {
      console.error('Error streaming response:', error);

      // Show error message
      setConversations(prev =>
        prev.map(item =>
          item.id === answerEntry.id
            ? {
                ...item,
                content: 'Sorry, there was an error processing your question. Please make sure the backend server is running on http://localhost:8000',
                isStreaming: false
              }
            : item
        )
      );
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
      setStreamingResponse('');
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const isDark = theme === 'dark';

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDark
        ? 'bg-gray-900'
        : 'bg-gray-50'
    }`}>
      {/* Header */}
      <div className={`border-b transition-colors duration-300 ${
        isDark
          ? 'bg-gray-800 border-gray-700'
          : 'bg-white border-gray-200'
      }`}>
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <h1 className={`text-xl font-semibold transition-colors duration-300 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              Q&A Assistant
            </h1>
          </div>

          <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-all duration-300 ${
              isDark
                ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        {conversations.length === 0 && (
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Lightbulb className="w-8 h-8 text-white" />
            </div>
            <h2 className={`text-3xl font-bold mb-2 transition-colors duration-300 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              Ask Me Anything
            </h2>
            <p className={`text-lg mb-4 transition-colors duration-300 ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Get instant answers to your questions or upload documents for analysis
            </p>

            {/* Quick Upload Area */}
            <div
              className={`max-w-md mx-auto p-6 border-2 border-dashed rounded-xl transition-all duration-300 ${
                isDragOver
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : isDark
                    ? 'border-gray-600 hover:border-gray-500'
                    : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <Upload className={`w-8 h-8 mx-auto mb-2 transition-colors duration-300 ${
                isDark ? 'text-gray-400' : 'text-gray-600'
              }`} />
              <p className={`text-sm mb-3 transition-colors duration-300 ${
                isDark ? 'text-gray-400' : 'text-gray-600'
              }`}>
                Drag & drop documents here or click to browse
              </p>
              <input
                type="file"
                multiple
                accept=".pdf,.txt,.doc,.docx,.csv,.xls,.xlsx"
                onChange={(e) => handleFileUpload(e.target.files)}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 cursor-pointer transition-colors duration-200"
              >
                Choose Files
              </label>
            </div>
          </div>
        )}

        {/* Uploaded Files Display */}
        {uploadedFiles.length > 0 && (
          <div className={`mb-6 p-4 rounded-xl transition-colors duration-300 ${
            isDark
              ? 'bg-gray-800 border border-gray-700'
              : 'bg-white border border-gray-200'
          }`}>
            <h3 className={`text-sm font-medium mb-3 transition-colors duration-300 ${
              isDark ? 'text-gray-300' : 'text-gray-700'
            }`}>
              📁 Uploaded Documents ({uploadedFiles.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {uploadedFiles.map((file) => (
                <div
                  key={file.id}
                  className={`flex items-center space-x-3 p-3 rounded-lg transition-colors duration-300 ${
                    isDark
                      ? 'bg-gray-700 hover:bg-gray-600'
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <File className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-medium truncate transition-colors duration-300 ${
                      isDark ? 'text-gray-200' : 'text-gray-900'
                    }`}>
                      {file.name}
                    </p>
                    <p className={`text-xs transition-colors duration-300 ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      {(file.size / 1024).toFixed(1)} KB • {file.uploadTime}
                    </p>
                  </div>
                  <button
                    onClick={() => removeFile(file.id)}
                    className={`p-1 rounded hover:bg-red-500 hover:text-white transition-colors duration-200 ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
            <div className={`mt-3 p-2 rounded-lg flex items-start space-x-2 ${
              isDark ? 'bg-blue-900/20' : 'bg-blue-50'
            }`}>
              <AlertCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-blue-600 dark:text-blue-400">
                Documents are ready for analysis. Ask questions about their content!
              </p>
            </div>
          </div>
        )}

        {/* Conversation Area */}
        <div className="space-y-4 mb-8">
          {conversations.map((item) => (
            <div
              key={item.id}
              className={`p-4 rounded-xl transition-all duration-300 ${
                item.type === 'question'
                  ? `ml-8 ${isDark
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-600 text-white'
                    }`
                  : item.type === 'system'
                  ? `${isDark
                      ? 'bg-gray-700 border border-gray-600 text-gray-300'
                      : 'bg-gray-100 border border-gray-300 text-gray-700'
                    }`
                  : `mr-8 ${isDark
                      ? 'bg-gray-800 border border-gray-700 text-gray-100'
                      : 'bg-white border border-gray-200 text-gray-900'
                    }`
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <span className={`text-sm font-medium ${
                  item.type === 'question'
                    ? 'text-blue-100'
                    : item.type === 'system'
                    ? isDark ? 'text-gray-400' : 'text-gray-600'
                    : isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  {item.type === 'question' ? 'You' : item.type === 'system' ? 'System' : 'Assistant'}
                </span>
                <span className={`text-xs ${
                  item.type === 'question'
                    ? 'text-blue-200'
                    : isDark ? 'text-gray-500' : 'text-gray-400'
                }`}>
                  {item.timestamp}
                </span>
              </div>
              <p className="text-sm leading-relaxed">
                {item.content}
                {item.isStreaming && (
                  <span className="inline-block w-2 h-4 bg-blue-500 ml-1 animate-pulse"></span>
                )}
              </p>
            </div>
          ))}

          {isLoading && (
            <div className={`mr-8 p-4 rounded-xl transition-colors duration-300 ${
              isDark
                ? 'bg-gray-800 border border-gray-700'
                : 'bg-white border border-gray-200'
            }`}>
              <div className="flex items-center space-x-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
                <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {isStreaming ? 'Generating response...' : 'Thinking...'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Question Input */}
        <div className={`sticky bottom-0 p-6 rounded-2xl shadow-lg transition-colors duration-300 ${
          isDark
            ? 'bg-gray-800 border border-gray-700'
            : 'bg-white border border-gray-200'
        }`}>
          <div className="space-y-4">
            {/* File Upload Section */}
            <div className="flex items-center justify-between">
              <label className={`text-sm font-medium transition-colors duration-300 ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Documents ({uploadedFiles.length})
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="file"
                  multiple
                  accept=".pdf,.txt,.doc,.docx,.csv,.xls,.xlsx"
                  onChange={(e) => handleFileUpload(e.target.files)}
                  className="hidden"
                  id="file-upload-bottom"
                />
                <label
                  htmlFor="file-upload-bottom"
                  className={`inline-flex items-center px-3 py-2 text-sm rounded-lg border cursor-pointer transition-all duration-200 ${
                    isDark
                      ? 'border-gray-600 text-gray-300 hover:bg-gray-700'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Add Files
                </label>
              </div>
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 transition-colors duration-300 ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Your Question
                {uploadedFiles.length > 0 && (
                  <span className={`ml-2 text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    (will analyze uploaded documents)
                  </span>
                )}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
                  placeholder={uploadedFiles.length > 0
                    ? "Ask a question about your documents..."
                    : "Type your question here..."
                  }
                  className={`w-full px-4 py-3 pr-12 rounded-xl border transition-all duration-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                      : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                  disabled={isLoading}
                />
                <button
                  onClick={handleSubmit}
                  disabled={isLoading || !question.trim()}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}