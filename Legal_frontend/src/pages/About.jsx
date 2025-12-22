import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Target, Award, Globe, Shield, Zap, FileText, Brain, Mail, Github, Linkedin, Twitter } from 'lucide-react';
import './About.css';

const About = () => {
  const [activeFaq, setActiveFaq] = useState(null);

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const team = [
    {
      name: 'Konda Hari Babu',
      role: 'Student Researcher',
      description: 'Btech in Computer Science with focus on NLP and legal tech',
      icon: <Brain size={32} />
    },
    {
      name: 'SHARON SWETHA',
      role: 'Data researcher',
      description: 'Specialist in legal datasets and annotation for AI training',
      icon: <Shield size={32} />
    },
    {
      name: 'LAKSHMI SRUTHI',
      role: 'Product Design',
      description: 'UX specialist focused on legal technology interfaces',
      icon: <Zap size={32} />
    }
  ];


  const faqs = [
    {
      question: '1️⃣ What types of legal documents can I upload?',
      answer: 'You can upload various legal documents such as agreements, contracts, notices, deeds, affidavits, and court judgments. The system automatically detects the document type, extracts key clauses, and summarizes its important sections for easy understanding.',
    },
    {
      question: '2️⃣ Is my uploaded document safe and private?',
      answer: 'Yes. Your documents are stored securely in an encrypted format within the system. All user accounts and files are linked through secure authentication (bcrypt + JWT), and your data never leaves the local or authorized database.'
    },
    {
      question: '3️⃣ What kind of analysis does the AI perform on my document?',
      answer: 'The AI analyzes uploaded documents for:Key clause extraction (e.g., termination, confidentiality, dispute resolution)Potential risk detection based on missing or unfavorable clausesOptional prediction of future case outcomes (for judgment datasets only)'
    },
    {
      question: '4️⃣ Can I use this platform without being a law expert?',
      answer: 'Absolutely. The platform is designed for students, researchers, and professionals who want to understand legal documents without deep legal expertise. It provides AI-generated summaries, explanations, and risk insights in simple, everyday language.'
    },
    {
      question: '5️⃣ What makes this platform different from normal document readers?',
      answer: 'Unlike a basic reader, this platform uses Natural Language Processing (NLP) and AI to:Understand the legal meaning behind your documentProvide summaries, clause extraction, and risk analysisOffer future predictions for judgment-based documentsAnd recommend lawyers or experts based on document context (optional feature)'
    }
  ];

  return (
    <div className="about-page">
      <div className="container">
        {/* Header Introduction */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="page-header"
        >
          <div className="header-content">
            <div className="header-text">
              <h1>LegalMate — Your AI-Powered Legal Assistant</h1>
              <p className="lead">
                LegalMate is an intelligent web application designed to simplify the way individuals 
                and professionals handle legal documents. It uses AI and NLP to summarize lengthy contracts, 
                extract key clauses, identify legal entities, and predict potential outcomes.
              </p>
              <div className="creator-info">
                <p className="creator-name">Created by Bhaskar and Team</p>
                <p className="creator-description">
                  Student & Developer passionate about building AI-driven solutions for real-world problems
                </p>
              </div>
            </div>
            <div className="header-image">
              <img 
                src="/images/my_photo.jpg" 
                alt="Bhaskar Palli" 
                className="creator-photo"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face';
                }}
              />
            </div>
          </div>
        </motion.div>

        {/* Purpose and Inspiration */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="purpose-section"
        >
          <div className="purpose-card">
            <Target size={48} className="purpose-icon" />
            <h2>Purpose and Inspiration</h2>
            <p>
              The inspiration behind LegalMate comes from the challenges people face when dealing with 
              complex legal documents. Many users, especially non-lawyers, find legal language difficult 
              to interpret. LegalMate aims to bridge this gap using AI and natural language understanding 
              to make legal information accessible and actionable.
            </p>
          </div>
        </motion.div>

        {/* Documentation Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="documentation-section"
        >
          <div className="doc-card">
            <FileText size={48} className="doc-icon" />
            <h2>Project Documentation</h2>
            <p>
              For detailed technical information, design methodology, and implementation details, 
              explore our official documentation:
            </p>
            <a 
              href="https://shorturl.at/bKswW" 
              target="_blank" 
              rel="noopener noreferrer"
              className="doc-link"
            >
              <Award size={20} />
              LegalMate Documentation (Google Docs)
            </a>
          </div>
        </motion.div>

        {/* Mission & Vision */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mission-vision-section"
        >
          <div className="mv-grid">
            <div className="mv-card mission">
              <Target size={40} />
              <h3>Our Mission</h3>
              <p>
                To empower users with AI tools that decode complex legal content into clear, 
                understandable insights — saving time, reducing confusion, and promoting fair understanding.
              </p>
            </div>
            <div className="mv-card vision">
              <Globe size={40} />
              <h3>Our Vision</h3>
              <p>
                To create a future where anyone can interpret legal data confidently, without needing 
                to rely solely on expert intervention — democratizing legal intelligence for all.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Team Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="team-section"
        >
          <h2>Our Team</h2>
          <div className="team-grid">
            {team.map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + index * 0.1 }}
                className="team-card"
              >
                <div className="team-avatar">
                  {member.icon}
                </div>
                <h3>{member.name}</h3>
                <p className="team-role">{member.role}</p>
                <p className="team-description">{member.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* FAQs Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="faq-section"
        >
          <h2>Frequently Asked Questions</h2>
          <div className="faq-grid">
            {faqs.map((faq, index) => (
              <div 
                key={index}
                className={`faq-item ${activeFaq === index ? 'active' : ''}`}
              >
                <div 
                  className="faq-question"
                  onClick={() => toggleFaq(index)}
                >
                  {faq.question}
                </div>
                <AnimatePresence>
                  {activeFaq === index && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="faq-answer"
                    >
                      {faq.answer}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Personal Note */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          className="personal-note-section"
        >
          <div className="note-card">
            <div className="quote-icon">"</div>
            <blockquote>
              LegalMate isn't just a project — it's a step toward making legal knowledge accessible 
              to everyone. Technology should simplify, not complicate, and LegalMate is my contribution 
              to that vision.
            </blockquote>
            <div className="signature">
              <p>— Bhaskar and Team</p>
              <div className="social-links">
                <a href="mailto:gowthamkumar2507@gmail.com" aria-label="Email">
                  <Mail size={24} />
                </a>
                <a href="https://github.com/Pallibhaskararao" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                  <Github size={24} />
                </a>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <Linkedin size={24} />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                  <Twitter size={24} />
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default About;