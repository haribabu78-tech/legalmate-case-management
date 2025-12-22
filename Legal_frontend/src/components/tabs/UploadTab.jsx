import React, { useRef } from 'react';
import '../../styles/tabs/UploadTab.css';

const UploadTab = ({ onUpload, isLoading, documents, onDeleteDocument }) => {
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        alert('Please upload a PDF file');
        return;
      }
      onUpload(file);
      fileInputRef.current.value = '';
    }
  };

  const handleDragDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/pdf') {
      onUpload(file);
    } else {
      alert('Please drop a PDF file');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="upload-tab">
      <div className="upload-container">
        <div className="upload-card">
          <div className="upload-content">
            <h2>📄 Upload Legal Document</h2>
            <p className="upload-description">
              Upload a PDF document to analyze clauses, risks, and generate summaries
            </p>

            {/* Drag & Drop Zone */}
            <div
              className="upload-zone"
              onDrop={handleDragDrop}
              onDragOver={handleDragOver}
            >
              <div className="upload-zone-content">
                <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" strokeWidth="2" />
                  <polyline points="17 8 12 3 7 8" strokeWidth="2" />
                  <line x1="12" y1="3" x2="12" y2="15" strokeWidth="2" />
                </svg>
                <p className="drag-text">Drag and drop your PDF here</p>
                <p className="or-text">or</p>
                <button
                  className="select-file-btn"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isLoading}
                >
                  {isLoading ? 'Uploading...' : 'Select File'}
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
              />
            </div>

            <div className="file-info">
              <p>✓ Supports PDF files only</p>
              <p>✓ Maximum file size: 50MB</p>
              <p>✓ Encrypted and secure</p>
            </div>
          </div>
        </div>

        {/* Documents List */}
        {documents.length > 0 && (
          <div className="documents-list">
            <h3>📚 Uploaded Documents ({documents.length})</h3>
            <div className="docs-grid">
              {documents.map((doc) => (
                <div key={doc} className="doc-item">
                  <div className="doc-info">
                    <p className="doc-name">{doc}</p>
                    <span className="doc-badge">PDF</span>
                  </div>
                  <button
                    className="delete-btn"
                    onClick={() => {
                      if (window.confirm(`Delete "${doc}"?`)) {
                        onDeleteDocument(doc);
                      }
                    }}
                    disabled={isLoading}
                  >
                    🗑️ Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadTab;
