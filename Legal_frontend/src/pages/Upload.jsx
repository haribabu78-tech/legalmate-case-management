import React, { useState, useCallback, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useDocument } from '../context/DocumentContext';
import { documentAPI } from '../services/api';

import { 
  Upload as UploadIcon, 
  FileText, 
  X, 
  Cloud, 
  CheckCircle, 
  Shield, 
  Lock, 
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import './Upload.css';

const UploadPage = ({ setCurrentDocument, agreedToTerms }) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  const { addDocument } = useDocument();
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [documentId, setDocumentId] = useState(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { setCurrentDocument: setCurrentDocumentFromContext } = useDocument();

  // Reset error when user interacts
  const resetError = () => setError('');

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  }, []);

  const handleFileInput = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
    // Reset input to allow uploading same file again
    e.target.value = '';
  };

  const validateFile = (file) => {
    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'
    ];
    
    const validExtensions = ['.pdf', '.docx', '.doc'];
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();

    if (file.size > 50 * 1024 * 1024) { // 50MB limit
      throw new Error('File size too large. Please upload files smaller than 50MB.');
    }

    if (!validTypes.includes(file.type) && !validExtensions.includes(fileExtension)) {
      throw new Error('Please upload a PDF or DOCX file.');
    }

    return true;
  };

  const processFile = (file) => {
    try {
      resetError();
      validateFile(file);
      
      setUploadedFile(file);
      setIsProcessing(true);
      uploadToBackend(file);
    } catch (err) {
      setError(err.message);
      setUploadedFile(null);
      setUploadProgress(0);
      setIsProcessing(false);
    }
  };

  const uploadToBackend = async (file) => {
    try {
      if (!user) {
        throw new Error('Not authenticated. Please login first.');
      }

      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found. Please login again.');
      }

      console.log('Starting file upload to backend...', { filename: file.name, size: file.size });
      
      // Use the API service to upload
      const uploadedDoc = await documentAPI.uploadDocument(file, token);
      
      console.log('Document uploaded successfully:', uploadedDoc);
      addDocument(uploadedDoc);
      
      setDocumentId(uploadedDoc.id);
      
      // Update both context sources for redundancy
      const docData = {
        id: uploadedDoc.id,
        name: uploadedDoc.original_filename,
        title: uploadedDoc.title,
        file_path: uploadedDoc.file_path,
        uploaded_at: uploadedDoc.uploaded_at,
        original_filename: uploadedDoc.original_filename
      };
      
      // Store in localStorage as fallback
      localStorage.setItem('recentUploadedDocument', JSON.stringify(docData));
      console.log('Stored in localStorage:', docData);
      
      setCurrentDocument(docData);
      setCurrentDocumentFromContext(docData);

      setUploadProgress(100);
      setIsProcessing(false);

      // Small delay for UX, then navigate
      setTimeout(() => {
        navigate('/analyze');
      }, 500);


    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to upload file. Please try again.');
      setUploadedFile(null);
      setUploadProgress(0);
      setIsProcessing(false);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    setUploadProgress(0);
    setError('');
    setIsProcessing(false);
  };

  const handleAnalyzeClick = () => {
    navigate('/analyze');
  };


  return (
    <div className="upload-page">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="page-header1"
        >
          <h1>Upload Legal Document</h1>
          <p>Upload your legal document for AI-powered analysis and insights</p>
        </motion.div>

        <div className="upload-container">
          {/* Error Display */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="error-message"
            >
              <AlertCircle size={20} />
              <span>{error}</span>
              <button onClick={resetError} className="error-close">
                <X size={16} />
              </button>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="upload-card"
          >
            <div className="upload-header">
              <div className="upload-icon">
                <UploadIcon size={32} />
              </div>
              <div>
                <h3>Upload Legal Document</h3>
                <p>Upload PDF or DOCX documents for AI analysis and insights</p>
              </div>
            </div>

            <div className="upload-area">
              <input
                id="file-upload"
                type="file"
                onChange={handleFileInput}
                accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="upload-input"
              />
              <label htmlFor="file-upload" className="upload-zone">
                <div className="upload-prompt">
                  <FileText size={48} />
                  <h4>Drop your document here or click to browse</h4>
                  <p>Supported formats: PDF, DOCX (Max: 50MB)</p>
                  {uploadedFile && (
                    <div className="selected-file">
                      <FileText size={16} />
                      <span>{uploadedFile.name}</span>
                    </div>
                  )}
                </div>
              </label>

              {isProcessing && (
                <div className="upload-progress">
                  <div className="progress-spinner"></div>
                  <p>Processing document...</p>
                </div>
              )}
            </div>

            <div className="upload-tips">
              <div className="tip">
                <CheckCircle size={16} />
                <span>Best for: Legal documents, contracts, court judgments</span>
              </div>
              <div className="tip">
                <CheckCircle size={16} />
                <span>Analysis includes: Content extraction, key insights, predictions</span>
              </div>
              <div className="tip">
                <CheckCircle size={16} />
                <span>Privacy: Documents are analyzed securely and encrypted</span>
              </div>
            </div>
          </motion.div>

          {/* Supported Types */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="supported-types"
          >
            <h4>Supported Document Types</h4>
            <div className="types-grid">
              {[
                'Employment Agreement',
                'Non-Disclosure Agreement',
                'Rental Agreement',
                'Service Agreement',
                'Court Judgment cases',
              ].map((type, index) => (
                <div key={index} className="type-card">
                  <FileText size={20} />
                  <span>{type}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Security Assurance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="security-assurance"
          >
            <div className="security-item">
              <Lock size={20} />
              <span>Bcrypt encryption</span>
            </div>
            <div className="security-item">
              <Shield size={20} />
              <span>Strict confidentiality</span>
            </div>
            <div className="security-item">
              <Cloud size={20} />
              <span>Secure cloud processing</span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default UploadPage;