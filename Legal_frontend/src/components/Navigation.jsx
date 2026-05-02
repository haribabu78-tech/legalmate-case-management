import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Scale, Menu, X, FileText, Search, Users, Info, Phone, 
  TrendingUp, MessageCircle, User, LogOut
} from 'lucide-react';
import './Navigation.css';

const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
  };

  // Navigation items for logged-in users
  const userNavItems = [
    { path: '/upload', label: 'Upload', icon: FileText },
    { path: '/analyze', label: 'Analyze', icon: Search },
    { path: '/prediction', label: 'Prediction', icon: TrendingUp },
    { path: '/assistant', label: 'Assistant', icon: MessageCircle },
    { path: '/lawyers', label: 'Lawyers', icon: Users },
    { path: '/about', label: 'About', icon: Info },
    { path: '/contact', label: 'Contact', icon: Phone },
    { path: '/dashboard', label: 'Dashboard', icon: User },
  ];

  // Navigation items for logged-out users
  const guestNavItems = [
    // { path: '/', label: 'Home', icon: Scale },
    // { path: '/prediction', label: 'Prediction', icon: TrendingUp },
    // { path: '/assistant', label: 'Assistant', icon: MessageCircle },
    // { path: '/lawyers', label: 'Lawyers', icon: Users },
    { path: '/about', label: 'About', icon: Info },
    { path: '/contact', label: 'Contact', icon: Phone }
  ];

  const currentNavItems = user ? userNavItems : guestNavItems;

  return (
    <>
      <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
        <div className="nav-container">
          <Link to="/" className="nav-logo">
            <Scale className="logo-icon" />
            <span>LegalMate</span>
          </Link>

          <div className="nav-links">
            {/* Navigation Items */}
            {currentNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {/* Auth Links */}
            {user ? (
              <div className="user-section">
                <button onClick={handleLogout} className='button-danger'>Logout</button>
              </div>
            ) : (
              <div className="auth-links">
                <Link 
                  to="/login" 
                  className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`}
                >
                  <User size={18} />
                  <span>Login</span>
                </Link>
                <Link 
                  to="/register" 
                  className={`nav-link ${location.pathname === '/register' ? 'active' : ''}`}
                >
                  <span>Register</span>
                </Link>
              </div>
            )}
          </div>

          <button 
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-menu-content">
          {/* Navigation Items */}
          {currentNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`mobile-nav-link ${location.pathname === item.path ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {/* Auth Links for Mobile */}
          {user ? (
            <>
              <div className="mobile-user-info">
                <span>Welcome, {user.name}</span>
              </div>
              <button 
                onClick={handleLogout}
                className="mobile-nav-link logout-btn"
              >
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`mobile-nav-link ${location.pathname === '/login' ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <User size={20} />
                <span>Login</span>
              </Link>
              <Link
                to="/register"
                className={`mobile-nav-link ${location.pathname === '/register' ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>Register</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default Navigation;