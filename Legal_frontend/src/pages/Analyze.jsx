import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, 
  AlertTriangle, 
  BookOpen,
  Copy,
  ChevronRight,
  Shield,
  Zap,
  Clock,
  TrendingUp,
  Target,
  PenTool,
  Layers,
  AlertCircle,
  Loader2,
  Upload
} from 'lucide-react';
import { summaryAPI, riskAPI, clauseAPI } from '../services/api';
import { useDocument } from '../context/DocumentContext';
import './Analyze.css';

const Analyze = () => {
  const navigate = useNavigate();
  const { documents } = useDocument();
  const [activeTool, setActiveTool] = useState(null);
  const [analysisResults, setAnalysisResults] = useState({});
  const [isProcessing, setIsProcessing] = useState({});
  const [typingProgress, setTypingProgress] = useState({});
  const [displayedContent, setDisplayedContent] = useState({});
  const [error, setError] = useState(null);
  const [documentName, setDocumentName] = useState('');
  const [analysisStats, setAnalysisStats] = useState({
    summary: { words: 0, time: 0 },
    risk: { words: 0, time: 0 },
    clauses: { words: 0, time: 0 }
  });

  const typingIntervalRef = useRef({});
  const contentBodyRef = useRef(null);

  const analysisTools = [
    {
      id: 'summary',
      name: 'Document Summary',
      icon: FileText,
      description: 'Get a plain-language summary of your document',
      color: 'blue',
      accentColor: '#3b82f6',
      api: summaryAPI.summarizeLastDocument
    },
    {
      id: 'risk',
      name: 'Risk Assessment',
      icon: AlertTriangle,
      description: 'Identify potential legal risks and issues',
      color: 'red',
      accentColor: '#ef4444',
      api: riskAPI.assessLastDocumentRisk
    },
    {
      id: 'clauses',
      name: 'Clause Extraction',
      icon: BookOpen,
      description: 'Extract and explain key legal clauses',
      color: 'green',
      accentColor: '#10b981',
      api: clauseAPI.extractLastDocumentClauses
    }
  ];

  // Update document name when documents from context change
  useEffect(() => {
  if (documents && documents.length > 0) {
    const lastDoc = documents[documents.length - 1];

    const docName =
      lastDoc.original_filename ||
      lastDoc.file_name ||
      lastDoc.title ||
      lastDoc.name ||
      'Untitled Document';

    setDocumentName(docName);
  } else {
    setDocumentName('No Document Uploaded');
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
}, [documents]);


  const simulateTypingEffect = (toolId, content, speed = 15) => {
    // Clear any existing interval
    if (typingIntervalRef.current[toolId]) {
      clearInterval(typingIntervalRef.current[toolId]);
    }

    setTypingProgress(prev => ({ ...prev, [toolId]: 0 }));
    setDisplayedContent(prev => ({ ...prev, [toolId]: '' }));

    let currentIndex = 0;
    const text = content || '';
    
    typingIntervalRef.current[toolId] = setInterval(() => {
      if (currentIndex <= text.length) {
        const progress = Math.min(100, (currentIndex / text.length) * 100);
        setTypingProgress(prev => ({ ...prev, [toolId]: progress }));
        setDisplayedContent(prev => ({ 
          ...prev, 
          [toolId]: text.substring(0, currentIndex) 
        }));
        
        // Auto-scroll to bottom as content generates
        if (contentBodyRef.current) {
          setTimeout(() => {
            contentBodyRef.current.scrollTop = contentBodyRef.current.scrollHeight;
          }, 0);
        }
        
        currentIndex++;
      } else {
        clearInterval(typingIntervalRef.current[toolId]);
        setTypingProgress(prev => ({ ...prev, [toolId]: 100 }));
      }
    }, speed);
  };

  const handleToolClick = async (toolId, isInitial = false) => {
    // Stop any ongoing typing
    if (typingIntervalRef.current[toolId]) {
      clearInterval(typingIntervalRef.current[toolId]);
    }

    setActiveTool(toolId);
    setIsProcessing(prev => ({ ...prev, [toolId]: true }));
    setError(null);

    const tool = analysisTools.find(t => t.id === toolId);
    const startTime = Date.now();

    try {
      const response = await tool.api();
      
      // Update document name from response if available
      if (response.filename) {
        setDocumentName(response.filename);
      }

      // Calculate processing time
      const processingTime = ((Date.now() - startTime) / 1000).toFixed(1);
      
      // Update stats
      const content = response.summary || response.risks || response.clauses || '';
      const wordCount = content.split(/\s+/).length;
      
      setAnalysisStats(prev => ({
        ...prev,
        [toolId]: {
          words: wordCount,
          time: parseFloat(processingTime)
        }
      }));

      setAnalysisResults(prev => ({
        ...prev,
        [toolId]: {
          ...response,
          processingTime,
          cached: response.cached || false,
          timestamp: new Date().toISOString()
        }
      }));

      // Start typing effect
      simulateTypingEffect(toolId, content);

    } catch (err) {
      console.error(`Error during ${toolId} analysis:`, err);
      setError(`Failed to analyze document: ${err.message}`);
      
      // Set placeholder data for demo
      setAnalysisResults(prev => ({
        ...prev,
        [toolId]: getFallbackData(toolId)
      }));
      
      const fallbackContent = toolId === 'summary' ? getFallbackData(toolId).summary : 
                             toolId === 'risk' ? getFallbackData(toolId).risks : 
                             getFallbackData(toolId).clauses;
      simulateTypingEffect(toolId, fallbackContent);
    } finally {
      setIsProcessing(prev => ({ ...prev, [toolId]: false }));
    }
  };

  const getFallbackData = (toolId) => {
    const fallbacks = {
      summary: {
        summary: "The document analysis service is currently unavailable. Please check your backend connection and try again.",
        cached: false,
        processingTime: 0
      },
      risk: {
        risks: "Unable to retrieve risk assessment data. Please ensure the backend is running and try again.",
        cached: false,
        processingTime: 0
      },
      clauses: {
        clauses: "Clause extraction service unavailable. Please verify backend connectivity and retry.",
        cached: false,
        processingTime: 0
      }
    };
    return fallbacks[toolId] || null;
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(analysisResults, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `legal-analysis-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    const content = analysisResults[activeTool];
    if (!content) return;

    try {
      const displayText = displayedContent[activeTool] || '';
      await navigator.clipboard.writeText(displayText);
      alert('Analysis results copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy:', err);
      alert('Failed to copy results');
    }
  };

  const formatContent = (text) => {
    if (!text) return '';
    
    // Split into paragraphs
    return text.split('\n\n').map((paragraph, idx) => {
      if (paragraph.trim().length === 0) return null;
      
      // Check if paragraph starts with a number (like in lists)
      const isListItem = /^\d+\.\s/.test(paragraph);
      
      if (isListItem) {
        return (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="list-item"
          >
            {paragraph}
          </motion.div>
        );
      }
      
      return (
        <motion.p 
          key={idx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          className="content-paragraph"
        >
          {paragraph}
        </motion.p>
      );
    }).filter(Boolean);
  };

  const renderAnalysisContent = () => {
    const tool = analysisTools.find(t => t.id === activeTool);
    const data = analysisResults[activeTool];
    const content = displayedContent[activeTool] || '';
    const isTypingComplete = typingProgress[activeTool] === 100;
    const stats = analysisStats[activeTool];

    if (!data) return null;

    return (
      <div className="analysis-content">
        <div className="content-header">
          <div className="header-left">
            <h2>
              <tool.icon size={24} />
              {tool.name}
            </h2>
            <div className="header-meta">
              <span className="meta-info">
                <Zap size={14} />
                {stats?.time || 0}s processing
              </span>
            </div>
          </div>
          
          {stats && (
            <div className="header-stats">
              <div className="stat-item">
                <Target size={16} />
                <span>{stats.words} words</span>
              </div>
              <div className="stat-item">
                <TrendingUp size={16} />
                <span>{(stats.words / (stats.time || 1)).toFixed(0)} wps</span>
              </div>
            </div>
          )}
          
          {/* Generation Progress Indicator - in header */}
          <div className="generation-indicator-header">
            <div className="progress-bar-horizontal">
              <div 
                className="progress-fill-horizontal" 
                style={{ width: `${typingProgress[activeTool] || 0}%` }}
              />
            </div>
            <span className="progress-percentage">{typingProgress[activeTool]?.toFixed(0) || 0}%</span>
          </div>
        </div>

        <div className="content-body">
          <div className="content-wrapper">
            {formatContent(content)}
            {!isTypingComplete && (
              <span className="typing-cursor">▌</span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="analyze-page">
      <div className="analyze-layout">
        {/* Tools Section - Fixed Side Panel */}
        <div className="tools-section">
          <div className="tools-header">
            <h2>Analysis Tools</h2>
            <p className="tools-subtitle">
              Advanced AI-powered legal document analysis
            </p>
          </div>

          <div className="document-status">
            <div className="status-card">
              <FileText size={20} />
              <div className="status-content">
                <div className="status-title">
                  {documentName || 'No Document Uploaded'}
                </div>
                <div className="status-meta">
                  {documentName ? 'Ready for analysis' : 'Upload a document to analyze'}
                </div>
              </div>
            </div>
          </div>

          <div className="tools-grid">
            {analysisTools.map((tool) => {
              const Icon = tool.icon;
              const isActive = activeTool === tool.id;
              const isLoading = isProcessing[tool.id];
              const hasResults = analysisResults[tool.id];
              
              return (
                <button
                  key={tool.id}
                  className={`tool-card ${isActive ? 'active' : ''} ${tool.color}`}
                  onClick={() => handleToolClick(tool.id)}
                  disabled={isLoading}
                >
                  <div className="tool-icon">
                    <Icon size={22} />
                  </div>
                  
                  <div className="tool-info">
                    <h3>{tool.name}</h3>
                    <p>{tool.description}</p>
                    
                    {hasResults && !isActive && (
                      <div className="tool-status">
                        <span className="status-dot ready" />
                        <span className="status-text">Ready</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="tool-indicator">
                    {isLoading ? (
                      <Loader2 size={18} className="spinning" />
                    ) : isActive ? (
                      <ChevronRight size={20} />
                    ) : hasResults ? (
                      <div className="check-mark">✓</div>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>

          {error && (
            <div className="error-banner">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Output Section - Scrollable Content Area */}
        <div className="output-section">
          <div className="output-header">
            <div className="header-left">
              <h1>Analysis Results</h1>
              {analysisResults[activeTool]?.timestamp && (
                <div className="result-timestamp">
                  <Clock size={14} />
                  {new Date(analysisResults[activeTool].timestamp).toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit'
                  })}
                </div>
              )}
            </div>
            
            <div className="output-actions">
              <button 
                className="btn btn-secondary"
                onClick={handleCopy}
                disabled={!analysisResults[activeTool]}
              >
                <Copy size={18} />
                Copy
              </button>
              <button 
                className="btn btn-primary"
                onClick={() => navigate('/upload')}
              >
                <Upload size={18} />
                Upload Now
              </button>
            </div>
          </div>

          <div className="output-content" ref={contentBodyRef}>
            <AnimatePresence mode="wait">
              {isProcessing[activeTool] ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="loading-state"
                >
                  <div className="loading-content">
                    <div className="loader-animation">
                      <div className="loader-orbits">
                        <div className="orbit" />
                        <div className="orbit" />
                        <div className="orbit" />
                      </div>
                      <PenTool size={32} className="loader-icon" />
                    </div>
                    
                    <div className="loading-text">
                      <h3>Analyzing Document</h3>
                      <p>Processing with AI...</p>
                      
                      <div className="loading-steps">
                        <div className="step">
                          <Layers size={16} />
                          <span>Parsing document structure</span>
                        </div>
                        <div className="step">
                          <Shield size={16} />
                          <span>Applying legal analysis models</span>
                        </div>
                        <div className="step">
                          <FileText size={16} />
                          <span>Generating insights</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : analysisResults[activeTool] ? (
                <motion.div
                  key={activeTool}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="analysis-results"
                >
                  {renderAnalysisContent()}
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="empty-state"
                >
                  <div className="empty-illustration">
                    <FileText size={64} />
                  </div>
                  <h2>Select an Analysis Tool</h2>
                  <p>Click a tool from the left panel to see results</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analyze;