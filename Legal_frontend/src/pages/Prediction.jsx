import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { 
  Upload, FileText, Target, BarChart3, Clock, 
  AlertTriangle, CheckCircle, TrendingUp, Zap, 
  ChevronRight, RefreshCw, Shield, Users, 
  Calendar, PieChart, Activity, Download,
  Info, ExternalLink, ArrowUpRight, Sparkles, Trash2
} from 'lucide-react';
import './Prediction.css';

const Prediction = () => {
  const { user } = useAuth();
  const [uploadedFile, setUploadedFile] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [recentDocuments, setRecentDocuments] = useState(() => {
    // Load documents from localStorage on component mount
    const stored = localStorage.getItem('recentDocuments');
    return stored ? JSON.parse(stored) : [];
  });
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);
  const resultsSectionRef = useRef(null);


  const fetchRecentDocuments = async () => {
    const token = localStorage.getItem('token');
  if (!token) {
    console.warn('No token found, skipping fetchRecentDocuments');
    return;
  }
    try {
      const response = await fetch('http://localhost:8000/api/predict/documents', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        // Show only last 3 documents
        const documents = data.documents.slice(0, 3) || [];
        setRecentDocuments(documents);
        // Store in localStorage
        localStorage.setItem('recentDocuments', JSON.stringify(documents));
      }
    } catch (error) {
      console.error('Error fetching recent documents:', error);
    }
  };

  const scrollToResults = () => {
    setTimeout(() => {
      if (resultsSectionRef.current) {
        resultsSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 300);
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploadedFile(file);
    setPredictionResult(null);
    setIsUploading(true);

      const formData = new FormData();
      formData.append('file', file);

      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found. Please login again.');
      }
      try {
        const response = await fetch('http://localhost:8000/api/predict', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setPredictionResult(data);
        // Scroll to results section
        scrollToResults();
      } else {
        alert('Error analyzing document. Please try again.');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to connect to server. Please check your connection.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAnalyzeDocument = async (fileName) => {
    if (!fileName) return;

    setIsAnalyzing(true);
    setSelectedDocument(fileName);
    const token = localStorage.getItem('token');

    try {
      const formData = new FormData();
      formData.append('file_name', fileName);

      const response = await fetch('http://localhost:8000/api/predict', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setPredictionResult(data);
        // Scroll to results section
        scrollToResults();
      } else {
        console.error('Analyze request failed:', response.statusText);
      }
    } catch (error) {
      console.error('Analysis error:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDeleteDocument = async (fileName) => {
    if (!fileName || !window.confirm(`Are you sure you want to delete ${formatFileName(fileName)}?`)) {
      return;
    }

  const token = localStorage.getItem('token');
  if (!token) {
    alert('Please login again');
    return;
  }

  try {
    const response = await fetch(
      `http://localhost:8000/api/predict/delete/${encodeURIComponent(fileName)}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

      if (response.ok) {
        // Remove from UI immediately
        const updatedDocs = recentDocuments.filter(doc => doc.file_name !== fileName);
        setRecentDocuments(updatedDocs);
        // Update localStorage
        localStorage.setItem('recentDocuments', JSON.stringify(updatedDocs));
        
        // If the deleted document was being displayed, clear the prediction
        if (selectedDocument === fileName) {
          setPredictionResult(null);
          setSelectedDocument(null);
        }
      } else {
        console.error('Delete request failed:', response.statusText);
        alert('Failed to delete document. Please try again.');
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Error deleting document.');
    }
  };

  const getPredictionDisplay = (outcome) => {
    const normalized = outcome.toLowerCase();
    if (normalized.includes('state') || normalized.includes('prosecution')) {
      return {
        text: 'In Favor of State/Prosecution',
        color: '#ef4444', // red
        bgColor: '#fee2e2',
        description: 'The analysis suggests the judgment may favor the prosecution or state.',
        emoji: '⚖️'
      };
    } else if (normalized.includes('accused') || normalized.includes('defendant')) {
      return {
        text: 'In Favor of Accused/Defendant',
        color: '#10b981', // green
        bgColor: '#d1fae5',
        description: 'The analysis suggests the judgment may favor the defendant.',
        emoji: '🛡️'
      };
    } else {
      return {
        text: outcome,
        color: '#f59e0b', // amber
        bgColor: '#fef3c7',
        description: 'The analysis suggests a neutral outcome.',
        emoji: '⚖️'
      };
    }
  };

  const getConfidenceLevel = (confidence) => {
    const confidencePercent = Math.round(confidence * 100);
    if (confidencePercent >= 85) {
      return {
        level: 'High',
        color: '#10b981',
        description: 'Strong confidence in prediction'
      };
    } else if (confidencePercent >= 70) {
      return {
        level: 'Moderate',
        color: '#f59e0b',
        description: 'Good confidence in prediction'
      };
    } else {
      return {
        level: 'Low',
        color: '#ef4444',
        description: 'Limited confidence - consider expert advice'
      };
    }
  };

  const formatFileName = (fileName) => {
    // Remove .pdf and underscores, add spaces
    return fileName
      .replace('.pdf', '')
      .replace(/_/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  const renderKeywordPills = (keywords) => {
    return keywords.map((keyword, index) => (
      <motion.span
        key={index}
        className="keyword-pill"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: index * 0.05 }}
        whileHover={{ scale: 1.1, y: -2 }}
      >
        {keyword}
      </motion.span>
    ));
  };

  const renderPredictionCard = () => {
    if (!predictionResult) return null;

    const predictionDisplay = getPredictionDisplay(predictionResult.predicted_outcome);
    const confidenceDisplay = getConfidenceLevel(predictionResult.confidence);
    const confidencePercent = Math.round(predictionResult.confidence * 100);

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="prediction-card"
      >
        <div className="prediction-header">
          <div className="header-left">
            <div className="prediction-emoji">{predictionDisplay.emoji}</div>
            <div>
              <h3>Analysis Complete</h3>
              <p>Document: {formatFileName(predictionResult.file_name)}</p>
            </div>
          </div>
          <div className="header-right">
            <button className="btn btn-secondary" onClick={() => window.print()}>
              <Download size={16} />
              Save Report
            </button>
          </div>
        </div>

        <div className="prediction-body">
          {/* Main Prediction */}
          <div className="main-prediction-section">
            <div className="prediction-badge" style={{ backgroundColor: predictionDisplay.bgColor, color: predictionDisplay.color }}>
              <Target size={20} />
              <span>Predicted Outcome</span>
            </div>
            <h2 className="prediction-outcome" style={{ color: predictionDisplay.color }}>
              {predictionDisplay.text}
            </h2>
            <p className="prediction-description">{predictionDisplay.description}</p>
          </div>

          {/* Confidence Score */}
          <div className="confidence-section">
            <div className="confidence-header">
              <div className="confidence-label">
                <Activity size={16} />
                <span>AI Confidence Score</span>
              </div>
              <span className="confidence-level" style={{ color: confidenceDisplay.color }}>
                {confidenceDisplay.level} Confidence
              </span>
            </div>
            <div className="confidence-meter">
              <div 
                className="confidence-fill" 
                style={{ 
                  width: `${confidencePercent}%`,
                  backgroundColor: confidenceDisplay.color
                }}
              />
            </div>
            <div className="confidence-details">
              <span className="confidence-percent">{confidencePercent}%</span>
              <span className="confidence-desc">{confidenceDisplay.description}</span>
            </div>
          </div>

          {/* Key Insights */}
          <div className="insights-section">
            <h4>Key Insights from Document</h4>
            <div className="keywords-container">
              {renderKeywordPills(predictionResult.top_keywords)}
            </div>
            <p className="insight-note">
              These keywords were most influential in the AI's analysis of your document.
            </p>
          </div>

          {/* Analysis Details */}
          <div className="details-grid">
            <div className="detail-card">
              <div className="detail-icon">
                <Clock size={20} />
              </div>
              <div className="detail-content">
                <h5>Analysis Method</h5>
                <p>AI analyzed document content using Legal-BERT model trained on court judgments</p>
              </div>
            </div>
            <div className="detail-card">
              <div className="detail-icon">
                <Shield size={20} />
              </div>
              <div className="detail-content">
                <h5>Important Note</h5>
                <p>{predictionResult.note || 'This analysis is for educational purposes only'}</p>
              </div>
            </div>
            <div className="detail-card">
              <div className="detail-icon">
                <Info size={20} />
              </div>
              <div className="detail-content">
                <h5>What This Means</h5>
                <p>This prediction is based on patterns in similar legal documents, not actual legal advice</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="prediction-page">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="page-header2"
        >
          <h1>Legal Judgment Predictor</h1>
          <p>
            Upload legal documents to get AI-powered predictions about potential case outcomes.
            <br />
            <small>Easy to understand insights for non-legal users</small>
          </p>
        </motion.div>

        {/* Upload Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="upload-section"
        >
          <div className="upload-card">
            <div className="upload-header">
              <div className="upload-icon">
                <Upload size={32} />
              </div>
              <div>
                <h3>Upload Legal Document</h3>
                <p>Upload PDF court documents for AI analysis and outcome prediction</p>
              </div>
            </div>

            <div className="upload-area">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileUpload}
                className="upload-input"
                id="document-upload"
              />
              <label htmlFor="document-upload" className="upload-zone">
                <div className="upload-prompt">
                  <FileText size={48} />
                  <h4>Drop your PDF here or click to browse</h4>
                  <p>Supported format: PDF documents only</p>
                  {uploadedFile && (
                    <div className="selected-file">
                      <FileText size={16} />
                      <span>{uploadedFile.name}</span>
                    </div>
                  )}
                </div>
              </label>

              {isUploading && (
                <div className="upload-progress">
                  <div className="progress-spinner"></div>
                  <p>Analyzing document with AI...</p>
                </div>
              )}
            </div>

            <div className="upload-tips">
              <div className="tip">
                <CheckCircle size={16} />
                <span>Best for: Court judgments, legal briefs, case documents</span>
              </div>
              <div className="tip">
                <CheckCircle size={16} />
                <span>Analysis includes: Outcome prediction, confidence score, key terms</span>
              </div>
              <div className="tip">
                <CheckCircle size={16} />
                <span>Privacy: Documents are analyzed securely and not stored permanently</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Recent Documents Section */}
        {recentDocuments.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="recent-documents-section"
          >
            <div className="section-header">
              <h3>Recently Analyzed Documents</h3>
              <button className="btn btn-text" onClick={fetchRecentDocuments}>
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            <div className="documents-grid">
              {recentDocuments.map((doc, index) => (
                <motion.div
                  key={index}
                  className="document-card"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5, transition: { duration: 0.2 } }}
                >
                  <div className="document-header">
                    <FileText size={20} />
                    <span className="document-time">{doc.predicted_at}</span>
                  </div>
                  <h4 className="document-title">{formatFileName(doc.file_name)}</h4>
                  <p className="document-meta">PDF Document • Last analyzed</p>
                  <div className="document-actions">
                    <button
                      className="btn btn-primary analyze-btn"
                      onClick={() => handleAnalyzeDocument(doc.file_name)}
                      disabled={isAnalyzing && selectedDocument === doc.file_name}
                    >
                      {isAnalyzing && selectedDocument === doc.file_name ? (
                        <>
                          <div className="spinner-small"></div>
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Zap size={16} />
                          Analyze Again
                        </>
                      )}
                    </button>
                    <button
                      className="btn btn-danger delete-btn"
                      onClick={() => handleDeleteDocument(doc.file_name)}
                      title="Delete this document"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Prediction Results */}
        <div ref={resultsSectionRef} style={{ scrollMarginTop: '80px' }}>
          <AnimatePresence>
            {predictionResult && renderPredictionCard()}
          </AnimatePresence>
        </div>

        {/* Disclaimer */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="disclaimer-section"
        >
          <div className="disclaimer-card">
            <AlertTriangle size={24} />
            <div className="disclaimer-content">
              <h4>Important Legal Disclaimer</h4>
              <p>
                This AI tool provides predictions based on pattern analysis for educational and 
                informational purposes only. It is not legal advice and should not be relied upon 
                for making legal decisions. Always consult with a qualified legal professional 
                for actual legal matters. The predictions are probabilistic and may not reflect 
                actual case outcomes.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Prediction;