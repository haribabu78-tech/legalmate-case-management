import React, { useState, useEffect } from 'react';
import { Upload, FileText, Search, AlertTriangle, CheckCircle, Send } from 'lucide-react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import './AILegalTeam.css';

const AILegalTeam = () => {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [chunkSize, setChunkSize] = useState(1000);
  const [overlap, setOverlap] = useState(200);
  const [analysisType, setAnalysisType] = useState('Contract Review');
  const [customQuery, setCustomQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('analysis');

  const API_BASE_URL = 'http://localhost:8000/api/ai-agents';

  // Fetch uploaded documents
  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/documents`);
      setDocuments(response.data.documents);
      if (response.data.documents.length > 0) {
        setSelectedDocument(response.data.documents[0]);
      }
    } catch (err) {
      console.error('Error fetching documents:', err);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('chunk_size', chunkSize);
      formData.append('overlap', overlap);

      const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setUploadedFile(file.name);
      setSelectedDocument(file.name);
      fetchDocuments();
      setError(null);
    } catch (err) {
      setError(err.response?.data?.detail || 'Error uploading file');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedDocument) {
      setError('Please upload a document first.');
      return;
    }

    const query = analysisType === 'Custom Query' ? customQuery : '';

    if (analysisType === 'Custom Query' && !query.trim()) {
      setError('Please enter a custom query.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/analyze`, {
        query: query,
        analysis_type: analysisType,
        chunk_size: chunkSize,
        overlap: overlap,
      }, {
        params: { document_name: selectedDocument },
      });

      setAnalysisResult(response.data);
      setActiveTab('analysis');
    } catch (err) {
      setError(err.response?.data?.detail || 'Error analyzing document');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDocument = async (docName) => {
    try {
      await axios.delete(`${API_BASE_URL}/documents/${docName}`);
      fetchDocuments();
      if (selectedDocument === docName) {
        setSelectedDocument(documents.find(d => d !== docName) || null);
      }
    } catch (err) {
      setError('Error deleting document');
    }
  };

  return (
    <div className="ai-legal-team-container">
      {/* Header */}
      <div className="team-header">
        <h1 className="team-title">👨‍⚖️ AI Legal Team Agents</h1>
        <p className="team-subtitle">
          Upload your legal document and let the <strong>AI LegalAdvisor</strong>, <strong>AI ContractsAnalyst</strong>,
          <strong>AI LegalStrategist</strong>, and <strong>AI Team Lead</strong> do the work for you.
        </p>
      </div>

      <div className="team-content">
        {/* Sidebar */}
        <aside className="team-sidebar">
          <div className="sidebar-section">
            <h3 className="section-title">Configuration</h3>

            <div className="form-group">
              <label>Chunk Size:</label>
              <input
                type="number"
                min="1"
                max="5000"
                value={chunkSize}
                onChange={(e) => setChunkSize(Number(e.target.value))}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Overlap:</label>
              <input
                type="number"
                min="1"
                max="1000"
                value={overlap}
                onChange={(e) => setOverlap(Number(e.target.value))}
                className="form-input"
              />
            </div>
          </div>

          <div className="sidebar-section">
            <h3 className="section-title">📄 Document Upload</h3>

            <label className="file-upload-label">
              <Upload size={20} />
              <span>Upload PDF Document</span>
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileUpload}
                className="file-input"
                disabled={loading}
              />
            </label>

            {uploadedFile && (
              <div className="success-message">
                ✅ {uploadedFile}
              </div>
            )}
          </div>

          <div className="sidebar-section">
            <h3 className="section-title">📂 Documents</h3>
            <div className="document-list">
              {documents.length > 0 ? (
                documents.map((doc) => (
                  <div key={doc} className="document-item">
                    <label className="document-label">
                      <input
                        type="radio"
                        name="document"
                        value={doc}
                        checked={selectedDocument === doc}
                        onChange={(e) => setSelectedDocument(e.target.value)}
                      />
                      <span>{doc}</span>
                    </label>
                    <button
                      onClick={() => handleDeleteDocument(doc)}
                      className="delete-btn"
                      title="Delete document"
                    >
                      ✕
                    </button>
                  </div>
                ))
              ) : (
                <p className="no-documents">No documents uploaded</p>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="team-main">
          {error && (
            <div className="error-message">
              <AlertTriangle size={20} />
              {error}
            </div>
          )}

          {/* Analysis Options */}
          <section className="analysis-section">
            <h2 className="section-heading">🔍 Select Analysis Type</h2>

            <div className="analysis-type-container">
              <select
                value={analysisType}
                onChange={(e) => setAnalysisType(e.target.value)}
                className="analysis-select"
              >
                <option value="Contract Review">Contract Review</option>
                <option value="Legal Research">Legal Research</option>
                <option value="Risk Assessment">Risk Assessment</option>
                <option value="Compliance Check">Compliance Check</option>
                <option value="Custom Query">Custom Query</option>
              </select>

              {analysisType === 'Custom Query' && (
                <textarea
                  value={customQuery}
                  onChange={(e) => setCustomQuery(e.target.value)}
                  placeholder="Enter your custom legal question..."
                  className="custom-query-input"
                  rows="4"
                />
              )}

              <button
                onClick={handleAnalyze}
                disabled={loading}
                className="analyze-button"
              >
                {loading ? 'Analyzing...' : 'Analyze'}
                {!loading && <Send size={18} />}
              </button>
            </div>
          </section>

          {/* Analysis Results */}
          {analysisResult && (
            <section className="results-section">
              <div className="tabs">
                <button
                  className={`tab ${activeTab === 'analysis' ? 'active' : ''}`}
                  onClick={() => setActiveTab('analysis')}
                >
                  <FileText size={18} /> Analysis
                </button>
                <button
                  className={`tab ${activeTab === 'key-points' ? 'active' : ''}`}
                  onClick={() => setActiveTab('key-points')}
                >
                  <CheckCircle size={18} /> Key Points
                </button>
                <button
                  className={`tab ${activeTab === 'recommendations' ? 'active' : ''}`}
                  onClick={() => setActiveTab('recommendations')}
                >
                  <AlertTriangle size={18} /> Recommendations
                </button>
              </div>

              <div className="tab-content">
                {activeTab === 'analysis' && (
                  <div className="content-panel">
                    <h3>📑 Detailed Analysis</h3>
                    <div className="markdown-content">
                      <ReactMarkdown>{analysisResult.analysis}</ReactMarkdown>
                    </div>
                  </div>
                )}

                {activeTab === 'key-points' && (
                  <div className="content-panel">
                    <h3>📌 Key Points Summary</h3>
                    <div className="markdown-content">
                      <ReactMarkdown>{analysisResult.key_points}</ReactMarkdown>
                    </div>
                  </div>
                )}

                {activeTab === 'recommendations' && (
                  <div className="content-panel">
                    <h3>📋 Recommendations</h3>
                    <div className="markdown-content">
                      <ReactMarkdown>{analysisResult.recommendations}</ReactMarkdown>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {!analysisResult && !loading && (
            <div className="placeholder">
              <FileText size={64} />
              <p>Upload a document and select an analysis type to get started</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AILegalTeam;
