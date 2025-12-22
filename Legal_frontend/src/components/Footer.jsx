import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, Mail, Phone, MapPin } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <Scale size={24} />
              <span>LegalMate</span>
            </Link>
            <p className="footer-description">
              Transforming legal document analysis with cutting-edge AI technology. 
              Making legal insights accessible to everyone.
            </p>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Platform</h4>
            <div className="footer-links">
              <Link to="/upload" className="footer-link">Document Analysis</Link>
              <Link to="/analyze" className="footer-link">AI Tools</Link>
              <Link to="/lawyers" className="footer-link">Legal Experts</Link>
              <Link to="/about" className="footer-link">About Us</Link>
            </div>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Support</h4>
            <div className="footer-links">
              <Link to="/contact" className="footer-link">Contact Us</Link>
              <Link to="/contact" className="footer-link">Help Center</Link>
              <Link to="/about" className="footer-link">Privacy Policy</Link>
              <Link to="/about" className="footer-link">Terms of Service</Link>
            </div>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Contact</h4>
            <div className="footer-links">
              <div className="footer-contact">
                <Mail size={16} />
                <span>support@legalai.com</span>
              </div>
              <div className="footer-contact">
                <Phone size={16} />
                <span>+91 9493193539</span>
              </div>
              <div className="footer-contact">
                <MapPin size={16} />
                <span>Vizianagarm, AP</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2024 LegalMate. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;