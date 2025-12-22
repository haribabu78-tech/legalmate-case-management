import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Scale, BookOpen, FileText, Upload, X } from 'lucide-react';
import DocumentChatbot from '../components/DocumentChatbot';
import { useDocument } from '../context/DocumentContext';
import './Assistant.css';

const Assistant = () => {
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [showDocumentSelector, setShowDocumentSelector] = useState(false);
  
  // Get documents from context instead of making separate API calls
  const { documents, isLoadingDocuments } = useDocument();

  const handleSelectDocument = (doc) => {
    setSelectedDocument(doc);
    setShowDocumentSelector(false);
  };

  const handleClearDocument = () => {
    setSelectedDocument(null);
  };

  const features = [
    {
      icon: Scale,
      title: "Case Research",
      description: "Find relevant legal precedents and similar cases"
    },
    {
      icon: BookOpen,
      title: "Legal Guidance",
      description: "Get explanations of legal terms and procedures"
    },
  ];

  return (
    <div className="assistant-page">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="page-header"
        >
          <h1>AI Legal Assistant</h1>
          <p>Get instant legal guidance and document analysis with our AI-powered assistant</p>
        </motion.div>

        <div className="assistant-content">
          {/* Features Overview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="features-overview"
          >
            <h2>How I Can Help You</h2>
            <div className="features-grid">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={index}
                    className="feature-card"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div className="feature-icon">
                      <Icon size={32} />
                    </div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Document Chatbot - For asking questions about uploaded documents */}
          {selectedDocument && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="document-chatbot-section"
            >
              <div className="document-chatbot-header">
                <div className="doc-title">
                  <FileText size={20} />
                  <div>
                    <h3>Ask Questions About Your Document</h3>
                    <p>{selectedDocument.original_filename || selectedDocument.title}</p>
                  </div>
                </div>
                <button 
                  onClick={handleClearDocument}
                  className="close-doc-btn"
                  title="Switch to a different document"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="document-chatbot-wrapper">
                <DocumentChatbot 
                  documentId={selectedDocument.id} 
                  documentName={selectedDocument.original_filename || selectedDocument.title}
                />
              </div>
            </motion.div>
          )}

          {/* Document Selector */}
          {!selectedDocument && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="document-selector-section"
            >
              <div className="selector-header">
                <h3>📄 Document Q&A</h3>
                <p>Upload or select a document to ask questions about it</p>
              </div>
              
              <div className="selector-content">
                {documents.length > 0 ? (
                  <div className="documents-list">
                    <h4>Your Documents:</h4>
                    <div className="docs-grid">
                      {documents.map((doc) => (
                        <motion.button
                          key={doc.id}
                          className="doc-card"
                          onClick={() => handleSelectDocument(doc)}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <FileText size={24} />
                          <div className="doc-info">
                            <p className="doc-name">{doc.original_filename || doc.title}</p>
                            <p className="doc-meta">
                              {new Date(doc.uploaded_at).toLocaleDateString()}
                            </p>
                          </div>
                          <span className="select-arrow">→</span>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="empty-state">
                    <Upload size={40} />
                    <p>No documents yet. Upload a document to get started!</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Disclaimer */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="disclaimer-section"
          >
            <div className="disclaimer-card">
              <h3>⚠️ Important Disclaimer</h3>
              <p>
                This AI Legal Assistant provides general information and guidance only. 
                It does not constitute legal advice and should not be relied upon as such. 
                Always consult with a qualified legal professional for specific legal matters. 
                The information provided may not reflect the most current legal developments.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Assistant;
