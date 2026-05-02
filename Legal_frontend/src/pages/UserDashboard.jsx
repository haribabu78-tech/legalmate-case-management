import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useDocument } from '../context/DocumentContext';
import { 
  User, FileText, BarChart3, Settings, HelpCircle,
  Download, Trash2, Eye, PieChart,
  Edit3, Key, UserX, BookOpen,
  Phone, Info, RefreshCw, ExternalLink
} from 'lucide-react';
import './UserDashboard.css';

// Helper function for date formatting
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (e) {
    return dateString;
  }
};

// Helper function to get API base URL
const getApiBaseUrl = () => {
  return 'http://127.0.0.1:8000';
};

const UserDashboard = () => {
  const [activeSection, setActiveSection] = useState('overview');
  const [user, setUser] = useState(null);
  const [loadingOperations, setLoadingOperations] = useState({});
  
  const { user: authUser, token } = useAuth();
  const { 
    documents: allDocuments, 
    isLoadingDocuments, 
    error: documentError,
    refreshDocuments,
    removeDocument 
  } = useDocument();

  // Set user from auth context
  useEffect(() => {
    if (authUser) {
      setUser(authUser);
    }
  }, [authUser]);

  // Calculate counts from documents
  const analyzedCount = allDocuments.filter(doc => doc.originalType === 'uploaded').length;
  const predictedCount = allDocuments.filter(doc => doc.originalType === 'predicted').length;
  const totalCount = analyzedCount + predictedCount;

  // Handle document deletion
  const handleDeleteDocument = async (documentId, originalType, fileName) => {
    if (window.confirm(`Are you sure you want to delete "${fileName}"? This action cannot be undone.`)) {
      setLoadingOperations(prev => ({ ...prev, [documentId]: 'deleting' }));
      
      try {
        const endpoint = originalType === 'uploaded' 
          ? `/api/documents/upload/delete/${encodeURIComponent(fileName)}`
          : `/api/documents/predict/delete/${encodeURIComponent(fileName)}`;
        
        const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          }
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to delete document: ${response.status} ${errorText}`);
        }
        
        const result = await response.json();
        console.log('Delete response:', result);
        
        // Remove from local state via context
        removeDocument(documentId);
        
        alert(`Document "${fileName}" deleted successfully!`);
        
      } catch (err) {
        console.error('Error deleting document:', err);
        alert(`Error deleting document: ${err.message}. Please try again.`);
      } finally {
        setLoadingOperations(prev => ({ ...prev, [documentId]: false }));
      }
    }
  };

  // Handle document download
  const handleDownloadDocument = async (documentId, originalType, fileName) => {
    setLoadingOperations(prev => ({ ...prev, [documentId]: 'downloading' }));
    
    try {
      const endpoint = originalType === 'uploaded'
        ? `/api/documents/upload/download/${encodeURIComponent(fileName)}`
        : `/api/documents/predict/download/${encodeURIComponent(fileName)}`;
      
      const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/pdf, application/json',
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to download document: ${response.status}`);
      }
      
      // Check if response is JSON (error) or file
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        // Handle JSON error response
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to download document');
      }
      
      // It's a file download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      console.log(`Downloaded: ${fileName}`);
      
    } catch (err) {
      console.error('Download error:', err);
      alert(`Error downloading document: ${err.message}. Please check backend connection.`);
    } finally {
      setLoadingOperations(prev => ({ ...prev, [documentId]: false }));
    }
  };

  const handleViewAnalysis = (document) => {
    const params = new URLSearchParams({
      document: document.id,
      type: document.originalType,
      file: encodeURIComponent(document.name)
    });
    window.location.href = `/analyze?${params.toString()}`;
  };

  // Open document in new tab
  const handleOpenDocument = async (documentId, originalType, fileName) => {
    setLoadingOperations(prev => ({ ...prev, [documentId]: 'opening' }));
    
    try {
      const endpoint = originalType === 'uploaded'
        ? `/api/documents/upload/download/${encodeURIComponent(fileName)}`
        : `/api/documents/predict/download/${encodeURIComponent(fileName)}`;
      
      const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to open document: ${response.status}`);
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      
      // Don't revoke URL immediately as it might be used by the new tab
      setTimeout(() => window.URL.revokeObjectURL(url), 10000);
      
    } catch (err) {
      console.error('Open error:', err);
      alert(`Error opening document: ${err.message}`);
    } finally {
      setLoadingOperations(prev => ({ ...prev, [documentId]: false }));
    }
  };

  // Navigation handlers
  const navigateToDocs = () => {
    window.open('https://docs.google.com/document/d/1oN5ObCCzdNKMBCBmBBNQZfnxObGStD1fJt0JfYKzzwg/edit?tab=t.kzvwqucdnbtb', '_blank');
  };

  const navigateToFAQ = () => {
    window.location.href = '/about';
  };

  const navigateToContact = () => {
    window.location.href = '/contact';
  };

  // Manual refresh function
  const handleManualRefresh = async () => {
    console.log('Manual refresh triggered');
    try {
      await refreshDocuments();
    } catch (err) {
      console.error('Refresh failed:', err);
    }
  };

  // Render different sections
  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return <OverviewSection 
          analyzedCount={analyzedCount}
          predictedCount={predictedCount}
          totalCount={totalCount}
          allDocuments={allDocuments}
          onDelete={handleDeleteDocument}
          onDownload={handleDownloadDocument}
          onViewAnalysis={handleViewAnalysis}
          onOpenDocument={handleOpenDocument}
          loading={isLoadingDocuments}
          onRefresh={handleManualRefresh}
          error={documentError}
          loadingOperations={loadingOperations}
        />;
      case 'profile':
        return <ProfileSection user={user} />;
      case 'settings':
        return <SettingsSection user={user} />;
      case 'support':
        return <SupportSection 
          onViewDocs={navigateToDocs}
          onViewFAQ={navigateToFAQ}
          onContact={navigateToContact}
        />;
      default:
        return <OverviewSection 
          analyzedCount={analyzedCount}
          predictedCount={predictedCount}
          totalCount={totalCount}
          allDocuments={allDocuments}
          onDelete={handleDeleteDocument}
          onDownload={handleDownloadDocument}
          onViewAnalysis={handleViewAnalysis}
          onOpenDocument={handleOpenDocument}
          loading={isLoadingDocuments}
          onRefresh={handleManualRefresh}
          error={documentError}
          loadingOperations={loadingOperations}
        />;
    }
  };

  return (
    <div className="ud-main">
      <div className="ud-container">
        {/* Sidebar */}
        <DashboardSidebar 
          activeSection={activeSection}
          setActiveSection={setActiveSection}
          user={user}
        />

        {/* Main Content */}
        <div className="ud-content-main">
          <DashboardHeader 
            user={user}
            activeSection={activeSection}
            onRefresh={handleManualRefresh}
            isLoading={isLoadingDocuments}
          />
          
          <div className="ud-content-area">
            {renderSection()}
          </div>
        </div>
      </div>
    </div>
  );
};

// Sidebar Component
const DashboardSidebar = ({ activeSection, setActiveSection, user }) => {
  const menuItems = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'support', label: 'Support', icon: HelpCircle },
  ];

  return (
    <div className="ud-sidebar">
      <div className="ud-sidebar-header">
        <div className="ud-sidebar-avatar">
          {user?.name ? user.name.charAt(0).toUpperCase() : <User size={32} />}
        </div>
        <div className="ud-sidebar-userinfo">
          <h3>{user?.full_name || user?.name || 'User'}</h3>
          <p>{user?.email || 'user@example.com'}</p>
        </div>
      </div>

      <nav className="ud-sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`ud-nav-item ${activeSection === item.id ? 'ud-nav-active' : ''}`}
              onClick={() => setActiveSection(item.id)}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

// Header Component
const DashboardHeader = ({ user, activeSection, onRefresh, isLoading }) => {
  const sectionTitles = {
    overview: 'Dashboard Overview',
    profile: 'User Profile',
    settings: 'Account Settings',
    support: 'Help & Support'
  };

  return (
    <header className="ud-header">
      <div className="ud-header-left">
        <h1 className="ud-header-title">{sectionTitles[activeSection]}</h1>
        <div className="ud-header-subtitle">
          <p>Welcome back, {user?.full_name || user?.name || 'User'}</p>
        </div>
      </div>
      
      <div className="ud-header-right">
        {activeSection === 'overview' && (
          <button 
            className="ud-btn ud-btn-secondary"
            onClick={onRefresh}
            disabled={isLoading}
            title="Refresh data from server"
          >
            <RefreshCw size={16} className={isLoading ? 'ud-spinning' : ''} />
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
        )}
        
        <div className="ud-user-menu">
          <div className="ud-header-avatar">
            {user?.name ? user.name.charAt(0).toUpperCase() : <User size={20} />}
          </div>
        </div>
      </div>
    </header>
  );
};

// Overview Section
const OverviewSection = ({ 
  analyzedCount,
  predictedCount,
  totalCount,
  allDocuments, 
  onDelete, 
  onDownload, 
  onViewAnalysis,
  onOpenDocument,
  loading,
  onRefresh,
  error,
  loadingOperations
}) => {

  return (
    <div className="ud-overview">
      {/* Stats Header */}
      <div className="ud-section-header">
        <div>
          <h2 className="ud-section-title">Document Analytics</h2>
          {error && (
            <p className="ud-error-message">⚠️ {error}. <button onClick={onRefresh} className="ud-text-link">Try again</button></p>
          )}
        </div>
        <button 
          className="ud-btn ud-btn-primary"
          onClick={onRefresh}
          disabled={loading}
          title="Refresh documents from server"
        >
          {loading ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="ud-stats-grid">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="ud-stat-card"
        >
          <div className="ud-stat-icon ud-stat-icon-primary">
            <FileText size={24} />
          </div>
          <div className="ud-stat-info">
            <h3>{analyzedCount}</h3>
            <p>Analyzed Documents</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="ud-stat-card"
        >
          <div className="ud-stat-icon ud-stat-icon-success">
            <PieChart size={24} />
          </div>
          <div className="ud-stat-info">
            <h3>{predictedCount}</h3>
            <p>Predicted Documents</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="ud-stat-card"
        >
          <div className="ud-stat-icon ud-stat-icon-warning">
            <BarChart3 size={24} />
          </div>
          <div className="ud-stat-info">
            <h3>{totalCount}</h3>
            <p>Total Documents</p>
          </div>
        </motion.div>
      </div>

      {/* All Documents Table */}
      <div className="ud-documents-section">
        <div className="ud-section-header">
          <h2 className="ud-section-title">All Documents ({totalCount})</h2>
          <div className="ud-doc-types">
            <div className="ud-type-indicator">
              <span className="ud-type-dot ud-type-uploaded"></span>
              <span>Uploaded</span>
            </div>
            <div className="ud-type-indicator">
              <span className="ud-type-dot ud-type-predicted"></span>
              <span>Predicted</span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="ud-loading">
            <div className="ud-loading-spinner"></div>
            <span>Loading documents...</span>
          </div>
        ) : allDocuments.length === 0 ? (
          <div className="ud-empty-state">
            <FileText size={48} className="ud-empty-icon" />
            <h3>No documents yet</h3>
            <p>You haven't uploaded or analyzed any documents</p>
            <button 
              className="ud-btn ud-btn-primary"
              onClick={() => window.location.href = '/upload'}
            >
              Upload Your First Document
            </button>
          </div>
        ) : (
          <div className="ud-table-wrapper">
            <div className="ud-table-header">
              <div className="ud-table-cell">Document Name</div>
              <div className="ud-table-cell">Type</div>
              <div className="ud-table-cell">Category</div>
              <div className="ud-table-cell">Upload Date</div>
              <div className="ud-table-cell">Actions</div>
            </div>
            
            {allDocuments.map((doc) => {
              const isLoading = loadingOperations[doc.id];
              return (
                <div key={doc.id} className="ud-table-row">
                  <div className="ud-table-cell ud-file-info">
                    <FileText size={20} />
                    <div className="ud-file-details">
                      <h4 title={doc.name}>{doc.name.length > 40 ? `${doc.name.substring(0, 40)}...` : doc.name}</h4>
                      <p>{doc.originalType === 'uploaded' ? 'User uploaded' : 'AI predicted'}</p>
                    </div>
                  </div>
                  
                  <div className="ud-table-cell">
                    <span className={`ud-type-badge ud-type-${doc.type}`}>
                      {doc.type}
                    </span>
                  </div>
                  
                  <div className="ud-table-cell">
                    <span className={`ud-status-badge ud-status-${doc.category}`}>
                      {doc.category}
                    </span>
                  </div>
                  
                  <div className="ud-table-cell">
                    <span className="ud-upload-date" title={doc.uploadDate}>
                      {formatDate(doc.uploadDate)}
                    </span>
                  </div>
                  
                  <div className="ud-table-cell ud-actions">
                    <button 
                      className="ud-icon-btn"
                      onClick={() => onViewAnalysis(doc)}
                      title="View Analysis"
                      disabled={isLoading}
                    >
                      <Eye size={16} />
                    </button>
                    <button 
                      className="ud-icon-btn"
                      onClick={() => onOpenDocument(doc.id, doc.originalType, doc.name)}
                      title="Open in new tab"
                      disabled={isLoading}
                    >
                      <ExternalLink size={16} />
                    </button>
                    <button 
                      className="ud-icon-btn"
                      onClick={() => onDownload(doc.id, doc.originalType, doc.name)}
                      title="Download"
                      disabled={isLoading}
                    >
                      {isLoading === 'downloading' ? (
                        <div className="ud-spinner-small"></div>
                      ) : (
                        <Download size={16} />
                      )}
                    </button>
                    <button 
                      className="ud-icon-btn ud-icon-btn-danger"
                      onClick={() => onDelete(doc.id, doc.originalType, doc.name)}
                      title="Delete"
                      disabled={isLoading}
                    >
                      {isLoading === 'deleting' ? (
                        <div className="ud-spinner-small"></div>
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// Profile Section
const ProfileSection = ({ user }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });

  const handleSave = () => {
    try {
      const updatedUser = { ...user, ...formData };
      localStorage.setItem('ud_cached_user', JSON.stringify(updatedUser));
      setIsEditing(false);
      alert('Profile saved locally! Changes will be lost on page refresh.');
    } catch (err) {
      console.error('Error saving profile:', err);
      alert('Error saving profile');
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || ''
    });
    setIsEditing(false);
  };

  return (
    <div className="ud-profile">
      <div className="ud-section-header">
        <h2 className="ud-section-title">Profile Information</h2>
        <button 
          className={`ud-btn ${isEditing ? 'ud-btn-danger' : 'ud-btn-secondary'}`}
          onClick={() => isEditing ? handleCancel() : setIsEditing(true)}
        >
          <Edit3 size={16} />
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      <div className="ud-profile-card">
        <div className="ud-profile-avatar">
          {user?.name ? user.name.charAt(0).toUpperCase() : <User size={64} />}
        </div>

        <div className="ud-profile-form">
          <div className="ud-form-group">
            <label className="ud-form-label">Full Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              disabled={!isEditing}
              placeholder="Enter your full name"
              className="ud-form-input"
            />
          </div>

          <div className="ud-form-group">
            <label className="ud-form-label">Email Address</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              disabled={!isEditing}
              placeholder="Enter your email"
              className="ud-form-input"
            />
          </div>

          <div className="ud-form-group">
            <label className="ud-form-label">Phone Number</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              disabled={!isEditing}
              placeholder="+1 (555) 123-4567"
              className="ud-form-input"
            />
          </div>

          {isEditing && (
            <div className="ud-form-actions">
              <button className="ud-btn ud-btn-primary" onClick={handleSave}>
                Save Changes Locally
              </button>
              <button className="ud-btn ud-btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="ud-security-section">
        <h3>Account Security</h3>
        <p className="ud-section-description">
          Manage your account security settings. Note: These are local changes only.
        </p>
        <div className="ud-security-actions">
          <button className="ud-btn ud-btn-secondary">
            <Key size={16} />
            Change Password (Local)
          </button>
          <button className="ud-btn ud-btn-danger">
            <UserX size={16} />
            Delete Account (Local)
          </button>
        </div>
      </div>
    </div>
  );
};

// Settings Section
const SettingsSection = ({ user }) => {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    analysisAlerts: true,
    autoUpload: false,
    darkMode: false,
    cacheDocuments: true,
    exportAnalytics: true
  });

  const handleCacheChange = (value) => {
    setSettings({...settings, cacheDocuments: value});
    if (!value) {
      localStorage.removeItem('ud_cached_docs');
      alert('Document cache cleared!');
    } else {
      alert('Document caching enabled');
    }
  };

  const handleClearAllCache = () => {
    if (window.confirm('Are you sure you want to clear all cached data? This will remove all locally stored documents and settings.')) {
      localStorage.removeItem('ud_cached_docs');
      localStorage.removeItem('ud_cached_user');
      alert('All cache cleared! Page will reload.');
      window.location.reload();
    }
  };

  return (
    <div className="ud-settings">
      <h2 className="ud-section-title">Account Settings</h2>
      <p className="ud-section-description">
        Configure your dashboard preferences. Most settings are stored locally in your browser.
      </p>
      
      <div className="ud-settings-grid">
        <div className="ud-setting-item">
          <div className="ud-setting-info">
            <h4>Cache Documents Locally</h4>
            <p>Store documents in browser for offline access</p>
          </div>
          <label className="ud-toggle">
            <input
              type="checkbox"
              checked={settings.cacheDocuments}
              onChange={(e) => handleCacheChange(e.target.checked)}
            />
            <span className="ud-toggle-slider"></span>
          </label>
        </div>

        <div className="ud-setting-item">
          <div className="ud-setting-info">
            <h4>Email Notifications</h4>
            <p>Receive email updates about document analysis</p>
          </div>
          <label className="ud-toggle">
            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={(e) => setSettings({...settings, emailNotifications: e.target.checked})}
            />
            <span className="ud-toggle-slider"></span>
          </label>
        </div>

        <div className="ud-setting-item">
          <div className="ud-setting-info">
            <h4>Analysis Alerts</h4>
            <p>Get notified when analysis is completed</p>
          </div>
          <label className="ud-toggle">
            <input
              type="checkbox"
              checked={settings.analysisAlerts}
              onChange={(e) => setSettings({...settings, analysisAlerts: e.target.checked})}
            />
            <span className="ud-toggle-slider"></span>
          </label>
        </div>

        <div className="ud-setting-item">
          <div className="ud-setting-info">
            <h4>Dark Mode</h4>
            <p>Switch to dark theme</p>
          </div>
          <label className="ud-toggle">
            <input
              type="checkbox"
              checked={settings.darkMode}
              onChange={(e) => setSettings({...settings, darkMode: e.target.checked})}
            />
            <span className="ud-toggle-slider"></span>
          </label>
        </div>

        <div className="ud-setting-item">
          <div className="ud-setting-info">
            <h4>Export Analytics</h4>
            <p>Allow automatic export of analytics data</p>
          </div>
          <label className="ud-toggle">
            <input
              type="checkbox"
              checked={settings.exportAnalytics}
              onChange={(e) => setSettings({...settings, exportAnalytics: e.target.checked})}
            />
            <span className="ud-toggle-slider"></span>
          </label>
        </div>
      </div>

      <div className="ud-cache-management">
        <h3>Cache Management</h3>
        <div className="ud-cache-actions">
          <button 
            className="ud-btn ud-btn-secondary"
            onClick={() => {
              localStorage.removeItem('ud_cached_docs');
              alert('Document cache cleared!');
            }}
          >
            Clear Document Cache
          </button>
          <button 
            className="ud-btn ud-btn-danger"
            onClick={handleClearAllCache}
          >
            Clear All Cache
          </button>
        </div>
      </div>
    </div>
  );
};

// Support Section
const SupportSection = ({ onViewDocs, onViewFAQ, onContact }) => {
  return (
    <div className="ud-support">
      <h2 className="ud-section-title">Help & Support</h2>
      <p className="ud-section-description">
        Get help with using the platform, troubleshooting issues, or contact our support team.
      </p>
      
      <div className="ud-support-grid">
        <div className="ud-support-card">
          <div className="ud-support-icon">
            <BookOpen size={32} />
          </div>
          <h3>Documentation</h3>
          <p>Read our comprehensive guides and API documentation to learn how to use all features.</p>
          <button className="ud-btn ud-btn-secondary" onClick={onViewDocs}>
            View Documentation
          </button>
        </div>

        <div className="ud-support-card">
          <div className="ud-support-icon">
            <Info size={32} />
          </div>
          <h3>FAQ & About</h3>
          <p>Find answers to common questions about the platform and learn about our features.</p>
          <button className="ud-btn ud-btn-secondary" onClick={onViewFAQ}>
            View FAQ & About
          </button>
        </div>

        <div className="ud-support-card">
          <div className="ud-support-icon">
            <Phone size={32} />
          </div>
          <h3>Contact Support</h3>
          <p>Get help from our support team for any issues or questions about the platform.</p>
          <button className="ud-btn ud-btn-secondary" onClick={onContact}>
            Contact Us
          </button>
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;