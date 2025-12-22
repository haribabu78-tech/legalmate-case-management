import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import './Home.css';
import { 
  Shield, Zap, Users, FileCheck, ArrowRight, CheckCircle,
  Upload, MessageCircle, AlertTriangle, FileText, Scale, BarChart
} from 'lucide-react';

const Home = ({ agreedToTerms, setAgreedToTerms }) => {
  const [showTerms, setShowTerms] = useState(!agreedToTerms);

  const stats = [
    { value: '10+', label: 'Documents Analyzed' },
    { value: '90%', label: 'Accuracy Rate' },
    { value: '1.5M+', label: 'Legal Precedents' },
    { value: '20+', label: 'Expert Lawyers' } 
  ];

  const keyFeatures = [
    {
      icon: Upload,
      title: 'Smart Document Upload',
      description: 'Support for PDF, DOCX, TXT with intelligent text extraction'
    },
    {
      icon: MessageCircle,
      title: 'AI Legal Assistant',
      description: 'Chat with voice input/output about your legal documents'
    },
    {
      icon: AlertTriangle,
      title: 'Risk Detection',
      description: 'Automatically identify potential legal risks and issues'
    },
    {
      icon: FileText,
      title: 'Clause Extraction',
      description: 'Extract and explain complex legal clauses in simple terms'
    },
    {
      icon: Scale,
      title: 'Judgment Prediction',
      description: 'Predict case outcomes based on historical data and precedents'
    },
    {
      icon: BarChart,
      title: 'Comprehensive Reports',
      description: 'Generate detailed analysis reports in multiple formats'
    }
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background">
          <div className="hero-glow"></div>
          <div className="hero-particles">
            {[...Array(20)].map((_, i) => (
              <div key={i} className="particle" style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`
              }}></div>
            ))}
          </div>
        </div>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="hero-content"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="hero-badge"
            >
              🚀 AI-Powered Legal Intelligence
            </motion.div>
            <h1 className="hero-title">
              Transform Legal Documents
              <span className="gradient-text"> Into Clear Insights</span>
            </h1>
            <p className="hero-subtitle">
              Advanced AI technology that analyzes, explains, and predicts outcomes for your legal documents. 
              Get instant risk assessment, clause explanations, and comprehensive reports.
            </p>
            <div className="hero-actions">
              <Link to="/upload" className="btn btn-primary btn-large glow-effect">
                <Zap size={20} />
                Start Analysis
                <ArrowRight size={20} />
              </Link>
              <Link to="/features" className="btn btn-secondary btn-large">
                Explore Features
              </Link>
            </div>
            <div className="hero-trust">
              <div className="trust-badges">
                <div className="trust-badge">🔒 Secure & Encrypted</div>
                <div className="trust-badge">⚡ Instant Results</div>
                <div className="trust-badge">🎯 95% Accuracy</div>
              </div>
            </div>
          </motion.div>

          {/* Stats Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="stats-bar"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                className="stat-item"
              >
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Key Features Section */}
      <section className="key-features-section">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="section-header"
          >
            <h2 className="section-title">Key Features</h2>
            <p className="section-subtitle">
              Everything you need for comprehensive legal document analysis powered by artificial intelligence
            </p>
          </motion.div>

          <div className="key-features-grid">
            {keyFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  whileHover={{ y: -5, scale: 1.02 }}
                  className="key-feature-card"
                >
                  <div className="key-feature-icon-wrapper">
                    <Icon size={32} className="key-feature-icon" />
                  </div>
                  <h3 className="key-feature-title">{feature.title}</h3>
                  <p className="key-feature-description">{feature.description}</p>
                  <div className="key-feature-arrow">
                    <ArrowRight size={16} />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works-section">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="section-header"
          >
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">
              Three simple steps to get comprehensive legal document analysis
            </p>
          </motion.div>

          <div className="steps-container">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="step"
            >
              <div className="step-number">01</div>
              <div className="step-content">
                <h3>Upload Document</h3>
                <p>Upload your legal document in PDF, DOCX, or TXT format</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="step"
            >
              <div className="step-number">02</div>
              <div className="step-content">
                <h3>AI Analysis</h3>
                <p>Our AI analyzes risks, extracts clauses, and provides insights</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="step"
            >
              <div className="step-number">03</div>
              <div className="step-content">
                <h3>Get Results</h3>
                <p>Receive comprehensive reports and actionable recommendations</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="cta-card"
          >
            <div className="cta-content">
              <h2 className="cta-title">Ready to Transform Your Legal Analysis?</h2>
              <p className="cta-description">
                Join thousands of legal professionals and individuals who trust our AI platform 
                for accurate, fast, and secure document analysis.
              </p>
              <div className="cta-actions">
                <Link to="/upload" className="btn btn-primary btn-large glow-effect">
                  <Zap size={20} />
                  Start Free Analysis
                  <ArrowRight size={20} />
                </Link>
                <Link to="/demo" className="btn btn-ghost btn-large">
                  Watch Demo
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Terms Modal */}
      {showTerms && (
        <div className="terms-modal-overlay">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="terms-modal"
          >
            <div className="terms-header">
              <Shield size={32} className="terms-icon" />
              <h2>Terms & Conditions</h2>
            </div>
            
            <div className="terms-content">
              <p>Welcome to LegalMate AI. Please read our terms carefully:</p>
              
              <div className="terms-list">
                <div className="term-item">
                  <CheckCircle size={20} />
                  <span >This is an AI-powered analysis tool, not legal advice</span>
                </div>
                <div className="term-item">
                  <CheckCircle size={20} />
                  <span>Consult qualified lawyers for critical legal matters</span>
                </div>
                <div className="term-item">
                  <CheckCircle size={20} />
                  <span>Your documents are processed securely with encryption</span>
                </div>
                <div className="term-item">
                  <CheckCircle size={20} />
                  <span>We do not store sensitive personal information</span>
                </div>
              </div>

              <div className="terms-actions">
                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    setAgreedToTerms(true);
                    setShowTerms(false);
                  }}
                >
                  I Understand & Agree
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Home;