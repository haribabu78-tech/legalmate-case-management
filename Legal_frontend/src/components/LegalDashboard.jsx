import React, { useState, useEffect } from 'react';
import aiAgentsAPI from '../services/api';
import UploadTab from './tabs/UploadTab';
import SummaryTab from './tabs/SummaryTab';
import ClausesTab from './tabs/ClausesTab';
import RiskAssessmentTab from './tabs/RiskAssessmentTab';
import ClauseCitationsTab from './tabs/ClauseCitationsTab';
import ChatbotTab from './tabs/ChatbotTab';
import '../styles/LegalDashboard.css';

const LegalDashboard = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [documents, setDocuments] = useState([]);
  const [currentDocument, setCurrentDocument] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Fetch documents on mount
  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setIsLoading(true);
      const response = await aiAgentsAPI.getDocuments();
      if (response.documents && Array.isArray(response.documents)) {
        setDocuments(response.documents);
        if (response.documents.length > 0) {
          setCurrentDocument(response.documents[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching documents:', err);
      setError('Failed to fetch documents');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDocumentUpload = async (file) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await aiAgentsAPI.uploadDocument(file);
      setUploadedFile(response.file_name);
      setSuccessMessage(`Document "${response.file_name}" uploaded successfully!`);
      
      // Refresh documents list
      await fetchDocuments();
      
      // Clear success message after 5 seconds
      setTimeout(() => setSuccessMessage(null), 5000);
      
      // Auto-switch to summary tab
      setTimeout(() => setActiveTab('summary'), 1500);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.response?.data?.detail || 'Upload failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteDocument = async (documentName) => {
    try {
      setIsLoading(true);
      await aiAgentsAPI.deleteDocument(documentName);
      setSuccessMessage(`Document "${documentName}" deleted successfully!`);
      await fetchDocuments();
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (err) {
      console.error('Delete error:', err);
      setError('Failed to delete document');
    } finally {
      setIsLoading(false);
    }
  };

  const isTabDisabled = documents.length === 0 && activeTab !== 'upload';

  return (
    <div className="legal-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="dashboard-title">⚖️ Legal AI Assistant</h1>
          <p className="dashboard-subtitle">Professional Document Analysis & Legal Research Platform</p>
        </div>
        {documents.length > 0 && (
          <div className="document-selector">
            <label>Current Document:</label>
            <select
              value={currentDocument || ''}
              onChange={(e) => setCurrentDocument(e.target.value)}
              className="document-select"
            >
              {documents.map((doc) => (
                <option key={doc} value={doc}>
                  {doc}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Status Messages */}
      {error && <div className="alert alert-error">{error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      {/* Tab Navigation */}
      <div className="tab-navigation">
        <button
          className={`tab-button ${activeTab === 'upload' ? 'active' : ''}`}
          onClick={() => setActiveTab('upload')}
        >
          📤 Upload
        </button>
        <button
          className={`tab-button ${activeTab === 'summary' ? 'active' : ''} ${isTabDisabled && activeTab !== 'summary' ? 'disabled' : ''}`}
          onClick={() => !isTabDisabled && setActiveTab('summary')}
          disabled={isTabDisabled && activeTab !== 'summary'}
        >
          📋 Summary
        </button>
        <button
          className={`tab-button ${activeTab === 'clauses' ? 'active' : ''} ${isTabDisabled && activeTab !== 'clauses' ? 'disabled' : ''}`}
          onClick={() => !isTabDisabled && setActiveTab('clauses')}
          disabled={isTabDisabled && activeTab !== 'clauses'}
        >
          📑 Clauses
        </button>
        <button
          className={`tab-button ${activeTab === 'risks' ? 'active' : ''} ${isTabDisabled && activeTab !== 'risks' ? 'disabled' : ''}`}
          onClick={() => !isTabDisabled && setActiveTab('risks')}
          disabled={isTabDisabled && activeTab !== 'risks'}
        >
          ⚠️ Risks
        </button>
        <button
          className={`tab-button ${activeTab === 'citations' ? 'active' : ''} ${isTabDisabled && activeTab !== 'citations' ? 'disabled' : ''}`}
          onClick={() => !isTabDisabled && setActiveTab('citations')}
          disabled={isTabDisabled && activeTab !== 'citations'}
        >
          📌 Citations
        </button>
        <button
          className={`tab-button ${activeTab === 'chat' ? 'active' : ''} ${isTabDisabled && activeTab !== 'chat' ? 'disabled' : ''}`}
          onClick={() => !isTabDisabled && setActiveTab('chat')}
          disabled={isTabDisabled && activeTab !== 'chat'}
        >
          💬 Chatbot
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'upload' && (
          <UploadTab
            onUpload={handleDocumentUpload}
            isLoading={isLoading}
            documents={documents}
            onDeleteDocument={handleDeleteDocument}
          />
        )}
        {activeTab === 'summary' && <SummaryTab documentName={currentDocument} isLoading={isLoading} />}
        {activeTab === 'clauses' && <ClausesTab documentName={currentDocument} isLoading={isLoading} />}
        {activeTab === 'risks' && <RiskAssessmentTab documentName={currentDocument} isLoading={isLoading} />}
        {activeTab === 'citations' && <ClauseCitationsTab documentName={currentDocument} isLoading={isLoading} />}
        {activeTab === 'chat' && <ChatbotTab documentName={currentDocument} isLoading={isLoading} />}
      </div>
    </div>
  );
};

export default LegalDashboard;
