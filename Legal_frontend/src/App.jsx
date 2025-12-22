import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DocumentProvider } from './context/DocumentContext';
import { motion, AnimatePresence } from 'framer-motion';
import Navigation from './components/Navigation';
import Home from './pages/Home';
import Upload from './pages/Upload';
import Analyze from './pages/Analyze';
import Lawyers from './pages/Lawyers';
import About from './pages/About';
import Contact from './pages/Contact';
import Footer from './components/Footer';
import Prediction from './pages/Prediction';
import Assistant from './components/DocumentChatbot';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import UserDashboard from './pages/UserDashboard';
import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="loading">Loading...</div>;
  }
  
  return user ? children : <Navigate to="/login" />;
};

// Public Route Component (redirect if already logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return !user ? children : <Navigate to="/dashboard" />;
};

function AppContent() {
  const [currentDocument, setCurrentDocument] = useState(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const { user } = useAuth();

  return (
    <div className="app">
      <Navigation />
      <AnimatePresence mode="wait">
        <Routes>
          <Route 
            path="/" 
            element={
              <Home 
                agreedToTerms={agreedToTerms} 
                setAgreedToTerms={setAgreedToTerms} 
              />
            } 
          />
          
          {/* Public Routes - Only accessible when logged out */}
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />
          <Route 
            path="/register" 
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            } 
          />
          
          {/* Protected Routes - Only accessible when logged in */}
          <Route 
            path="/upload" 
            element={
              <ProtectedRoute>
                <Upload 
                  setCurrentDocument={setCurrentDocument}
                  agreedToTerms={agreedToTerms}
                />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/analyze" 
            element={
              <ProtectedRoute>
                <Analyze 
                  currentDocument={currentDocument}
                />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <UserDashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Public routes accessible to all */}
          <Route path="/prediction" element={<Prediction />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/lawyers" element={<Lawyers />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </AnimatePresence>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <DocumentProvider>
        <Router>
          <AppContent />
        </Router>
      </DocumentProvider>
    </AuthProvider>
  );
}

export default App;