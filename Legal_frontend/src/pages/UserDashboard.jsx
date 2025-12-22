import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useDocument } from '../context/DocumentContext';
import { documentAPI } from '../services/api';
import { 
  User, FileText, BarChart3, Bell, Settings, LogOut,
  Upload, Download, Trash2, Eye, Search, Filter,
  Shield, AlertTriangle, CheckCircle, Clock,
  PieChart, TrendingUp, HelpCircle, Mail,
  Edit3, Key, UserX, RefreshCw, AlertCircle
} from 'lucide-react';
import './UserDashboard.css';

const UserDashboard = () => {
  const [activeSection, setActiveSection] = useState('overview');
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [error, setError] = useState(null);
  const [backendConnected, setBackendConnected] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  
  const { user: authUser } = useAuth();
  const { documents, isLoadingDocuments, loadDocuments, removeDocument } = useDocument();

  // Set user from auth context
  useEffect(() => {
    if (authUser) {
      setUser(authUser);
      localStorage.setItem('cachedUser', JSON.stringify(authUser));
    }
  }, [authUser]);

  const loadFreshData = async () => {
    if (refreshing) return;
    
    setRefreshing(true);
    setError(null);
    
    try {
      console.log('Fetching fresh data from backend...');
      
      // Test backend connection first
      const connectionTest = await fetch('/api/health');
      if (!connectionTest.ok) {
        throw new Error('Backend server is not available');
      }
      
      setBackendConnected(true);
      
      // Reload documents from context
      await loadDocuments();
      console.log('Fresh data loaded');
      setLastUpdated(new Date());

    } catch (err) {
      console.error('Error loading fresh data:', err);
      setError(err.message);
      setBackendConnected(false);
    } finally {
      setRefreshing(false);
    }
  };

  // Filter documents based on search and filter
  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = (doc.original_filename || doc.name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || (doc.type || 'all') === filterType;
    return matchesSearch && matchesFilter;
  });

  // Stats calculation using cached data
  const stats = {
    totalDocuments: documents.length,
    analyzedDocuments: documents.filter(doc => doc.processed).length,
    highRiskDocuments: documents.filter(doc => doc.riskLevel === 'high').length,
    totalClauses: documents.reduce((sum, doc) => sum + (doc.clauseCount || 0), 0)
  };

  // Handle document actions
  const handleDeleteDocument = async (documentId) => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      try {
        // Try to delete from backend if connected
        if (backendConnected) {
          await documentAPI.deleteDocument(documentId);
        }
        
        // Remove from context state
        removeDocument(documentId);
        
        // Show success message
        alert('Document deleted successfully');
      } catch (err) {
        console.error('Error deleting document:', err);
        alert('Error deleting document. Please try again.');
      }
    }
  };

  const handleDownloadDocument = async (document) => {
    try {
      // Use API to download if connected
      if (backendConnected) {
        console.log('Downloading:', document.original_filename);
        const blob = await documentAPI.downloadDocument(document.id);
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = document.original_filename;
        a.click();
      } else {
        // If backend not connected, try to create a dummy download
        alert('Backend not available. Cannot download document at this time.');
      }
    } catch (err) {
      console.error('Download error:', err);
      alert('Error downloading document. Please check backend connection.');
    }
  };

  const handleViewAnalysis = (document) => {
    // Navigate to analysis page
    console.log('Viewing analysis for:', document.original_filename);
    // You can implement navigation logic here
    window.location.href = `/analyze?document=${document.id}`;
  };

  // Render different sections
  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return <OverviewSection 
          stats={stats} 
          documents={documents}
          backendConnected={backendConnected}
          lastUpdated={lastUpdated}
          onRefresh={loadFreshData}
          loading={refreshing}
        />;
      case 'documents':
        return (
          <DocumentsSection
            documents={filteredDocuments}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            filterType={filterType}
            setFilterType={setFilterType}
            onDelete={handleDeleteDocument}
            onDownload={handleDownloadDocument}
            onViewAnalysis={handleViewAnalysis}
            backendConnected={backendConnected}
            cachedData={cachedDocuments.length > 0 && !backendConnected}
          />
        );
      case 'profile':
        return <ProfileSection user={user} />;
      case 'settings':
        return <SettingsSection user={user} />;
      case 'support':
        return <SupportSection />;
      default:
        return <OverviewSection 
          stats={stats} 
          documents={documents}
          backendConnected={backendConnected}
          lastUpdated={lastUpdated}
          onRefresh={loadFreshData}
          loading={refreshing}
        />;
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        {/* Sidebar */}
        <DashboardSidebar 
          activeSection={activeSection}
          setActiveSection={setActiveSection}
          user={user}
        />

        {/* Main Content */}
        <div className="dashboard-main">
          <DashboardHeader 
            user={user}
            activeSection={activeSection}
            backendConnected={backendConnected}
            lastUpdated={lastUpdated}
            onRefresh={loadFreshData}
            loading={refreshing}
          />
          
          <div className="dashboard-content">
            {error && (
              <div className="connection-warning">
                <AlertCircle size={18} />
                <span>{error}</span>
                {cachedDocuments.length > 0 && (
                  <span className="cache-info">Showing cached data</span>
                )}
              </div>
            )}
            
            {!backendConnected && cachedDocuments.length > 0 && (
              <div className="cache-notice">
                <AlertTriangle size={18} />
                <div>
                  <strong>Offline Mode:</strong> Showing cached data from {lastUpdated ? lastUpdated.toLocaleString() : 'previous session'}.
                  <button onClick={loadFreshData} className="btn-refresh">
                    <RefreshCw size={14} />
                    Try Reconnect
                  </button>
                </div>
              </div>
            )}
            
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
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'support', label: 'Support', icon: HelpCircle },
  ];

  return (
    <div className="dashboard-sidebar">
      <div className="sidebar-header">
        <div className="user-avatar">
          {user?.name ? user.name.charAt(0).toUpperCase() : <User size={32} />}
        </div>
        <div className="user-info">
          <h3>{user?.full_name || user?.name || 'User'}</h3>
          <p>{user?.email || 'user@example.com'}</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`nav-item ${activeSection === item.id ? 'active' : ''}`}
              onClick={() => setActiveSection(item.id)}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button className="nav-item logout-btn">
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

// Header Component
const DashboardHeader = ({ user, activeSection, backendConnected, lastUpdated, onRefresh, loading }) => {
  const sectionTitles = {
    overview: 'Dashboard Overview',
    documents: 'Document Management',
    profile: 'User Profile',
    settings: 'Account Settings',
    support: 'Help & Support'
  };

  return (
    <header className="dashboard-header">
      <div className="header-left">
        <h1>{sectionTitles[activeSection]}</h1>
        <div className="header-subtitle">
          <p>Welcome back, {user?.full_name || user?.name || 'User'}!</p>
          {lastUpdated && (
            <span className="last-updated">
              Last updated: {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>
      </div>
      
      <div className="header-right">
        <div className="connection-status">
          {backendConnected ? (
            <span className="status-connected">
              <CheckCircle size={14} />
              Connected
            </span>
          ) : (
            <span className="status-disconnected">
              <AlertCircle size={14} />
              Offline
            </span>
          )}
        </div>
        
        <button 
          className={`icon-btn refresh-btn ${loading ? 'loading' : ''}`}
          onClick={onRefresh}
          disabled={loading}
          title="Refresh data"
        >
          <RefreshCw size={18} />
        </button>
        
        <div className="user-menu">
          <div className="user-avatar small">
            {user?.name ? user.name.charAt(0).toUpperCase() : <User size={20} />}
          </div>
        </div>
      </div>
    </header>
  );
};

// Overview Section
const OverviewSection = ({ stats, documents, backendConnected, lastUpdated, onRefresh, loading }) => {
  return (
    <div className="overview-section">
      {/* Stats Header */}
      <div className="section-header">
        <div>
          <h2>Dashboard Overview</h2>
          <p className="section-subtitle">
            {backendConnected ? 'Real-time data' : 'Cached data'} • 
            Updated {lastUpdated ? lastUpdated.toLocaleTimeString() : 'never'}
          </p>
        </div>
        <button 
          className="btn btn-secondary"
          onClick={onRefresh}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="stat-card"
        >
          <div className="stat-icon primary">
            <FileText size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.totalDocuments}</h3>
            <p>Total Documents</p>
          </div>
          <div className="stat-trend">
            <TrendingUp size={14} />
            <span>+{stats.totalDocuments > 0 ? Math.floor(stats.totalDocuments / 2) : 0} this week</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="stat-card"
        >
          <div className="stat-icon success">
            <CheckCircle size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.analyzedDocuments}</h3>
            <p>Analyzed</p>
          </div>
          <div className="stat-trend">
            <span>{stats.analyzedDocuments > 0 ? `${Math.round((stats.analyzedDocuments / stats.totalDocuments) * 100)}%` : '0%'} processed</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="stat-card"
        >
          <div className="stat-icon warning">
            <AlertTriangle size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.highRiskDocuments}</h3>
            <p>High Risk</p>
          </div>
          <div className="stat-trend">
            <span>{stats.highRiskDocuments > 0 ? `${Math.round((stats.highRiskDocuments / stats.totalDocuments) * 100)}%` : '0%'} risk rate</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="stat-card"
        >
          <div className="stat-icon info">
            <PieChart size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.totalClauses}</h3>
            <p>Total Clauses</p>
          </div>
          <div className="stat-trend">
            <span>~{stats.totalClauses > 0 ? Math.round(stats.totalClauses / (stats.analyzedDocuments || 1)) : 0} avg per doc</span>
          </div>
        </motion.div>
      </div>

      {/* Recent Documents */}
      <div className="recent-documents">
        <div className="section-header">
          <h2>Recent Documents</h2>
          <button className="btn btn-primary">
            <Upload size={16} />
            Upload New
          </button>
        </div>

        {documents.length === 0 ? (
          <div className="empty-state">
            <FileText size={48} />
            <h3>No documents yet</h3>
            <p>Upload your first legal document to get started</p>
            <button className="btn btn-primary">
              <Upload size={16} />
              Upload First Document
            </button>
          </div>
        ) : (
          <div className="documents-grid">
            {documents.slice(0, 4).map((doc, index) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="document-card"
              >
                <div className="doc-header">
                  <FileText size={20} className="doc-icon" />
                  <div className="doc-info">
                    <h4>{doc.name}</h4>
                    <p>{doc.uploadDate} • {doc.size || 'N/A'}</p>
                  </div>
                  <div className={`status-badge status-${doc.status}`}>
                    {doc.status}
                  </div>
                </div>
                
                <p className="doc-summary">
                  {doc.summary || 'No summary available'}
                </p>
                
                <div className="doc-actions">
                  <button className="btn btn-secondary btn-small">
                    <Eye size={14} />
                    View
                  </button>
                  <button className="btn btn-secondary btn-small">
                    <Download size={14} />
                    Download
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Documents Section
const DocumentsSection = ({ 
  documents, 
  searchTerm, 
  setSearchTerm, 
  filterType, 
  setFilterType,
  onDelete,
  onDownload,
  onViewAnalysis,
  backendConnected,
  cachedData
}) => {
  return (
    <div className="documents-section">
      <div className="section-header">
        <div>
          <h2>Document Management</h2>
          {cachedData && (
            <p className="section-subtitle">Showing cached data - Backend not available</p>
          )}
        </div>
        <button className="btn btn-primary">
          <Upload size={16} />
          Upload Document
        </button>
      </div>

      {/* Search and Filter */}
      <div className="documents-controls">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search documents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-dropdown">
          <Filter size={16} />
          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="rental">Rental</option>
            <option value="employment">Employment</option>
            <option value="nda">NDA</option>
            <option value="general">General</option>
          </select>
        </div>
      </div>

      {/* Documents Table */}
      <div className="documents-table">
        {documents.length === 0 ? (
          <div className="empty-state">
            <FileText size={48} />
            <h3>No documents found</h3>
            <p>Upload your first legal document to get started</p>
            <button className="btn btn-primary">
              <Upload size={16} />
              Upload First Document
            </button>
          </div>
        ) : (
          <div className="table-container">
            <div className="table-header">
              <div className="table-cell">Document Name</div>
              <div className="table-cell">Type</div>
              <div className="table-cell">Status</div>
              <div className="table-cell">Risk Level</div>
              <div className="table-cell">Actions</div>
            </div>
            
            {documents.map((doc) => (
              <div key={doc.id} className="table-row">
                <div className="table-cell file-info">
                  <FileText size={20} />
                  <div>
                    <h4>{doc.name}</h4>
                    <p>{doc.size || 'N/A'} • {doc.uploadDate || 'Date unknown'}</p>
                  </div>
                </div>
                
                <div className="table-cell">
                  <span className={`type-badge type-${doc.type || 'general'}`}>
                    {doc.type || 'general'}
                  </span>
                </div>
                
                <div className="table-cell">
                  <span className={`status-badge status-${doc.status || 'pending'}`}>
                    {doc.status || 'pending'}
                  </span>
                </div>
                
                <div className="table-cell">
                  <span className={`risk-badge risk-${doc.riskLevel || 'unknown'}`}>
                    {doc.riskLevel || 'unknown'} risk
                  </span>
                </div>
                
                <div className="table-cell actions">
                  <button 
                    className="icon-btn"
                    onClick={() => onViewAnalysis(doc)}
                    title="View Analysis"
                    disabled={!backendConnected && !doc.processed}
                  >
                    <Eye size={16} />
                  </button>
                  <button 
                    className="icon-btn"
                    onClick={() => onDownload(doc)}
                    title="Download"
                    disabled={!backendConnected}
                  >
                    <Download size={16} />
                  </button>
                  <button 
                    className="icon-btn danger"
                    onClick={() => onDelete(doc.id)}
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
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
    phone: ''
  });

  const handleSave = () => {
    // Save to localStorage
    try {
      localStorage.setItem('cachedUser', JSON.stringify({ ...user, ...formData }));
      setIsEditing(false);
      alert('Profile saved locally!');
    } catch (err) {
      console.error('Error saving profile:', err);
      alert('Error saving profile');
    }
  };

  return (
    <div className="profile-section">
      <div className="profile-header">
        <h2>Profile Information</h2>
        <button 
          className="btn btn-secondary"
          onClick={() => setIsEditing(!isEditing)}
        >
          <Edit3 size={16} />
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      <div className="profile-card">
        <div className="profile-avatar">
          {user?.name ? user.name.charAt(0).toUpperCase() : <User size={64} />}
        </div>

        <div className="profile-form">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              disabled={!isEditing}
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              disabled={!isEditing}
            />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              disabled={!isEditing}
              placeholder="+1 (555) 123-4567"
            />
          </div>

          {isEditing && (
            <button className="btn btn-primary" onClick={handleSave}>
              Save Changes Locally
            </button>
          )}
        </div>
      </div>

      <div className="security-section">
        <h3>Security</h3>
        <div className="security-actions">
          <button className="btn btn-secondary">
            <Key size={16} />
            Change Password
          </button>
          <button className="btn btn-secondary danger">
            <UserX size={16} />
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
};

// Settings Section - No changes needed
const SettingsSection = ({ user }) => {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    analysisAlerts: true,
    autoUpload: false,
    darkMode: false,
    cacheDocuments: true
  });

  return (
    <div className="settings-section">
      <h2>Account Settings</h2>
      
      <div className="settings-grid">
        <div className="setting-item">
          <div className="setting-info">
            <h4>Cache Documents Locally</h4>
            <p>Store documents in browser for offline access</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.cacheDocuments}
              onChange={(e) => setSettings({...settings, cacheDocuments: e.target.checked})}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="setting-item">
          <div className="setting-info">
            <h4>Email Notifications</h4>
            <p>Receive email updates about document analysis</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={(e) => setSettings({...settings, emailNotifications: e.target.checked})}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="setting-item">
          <div className="setting-info">
            <h4>Analysis Alerts</h4>
            <p>Get notified when analysis is completed</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.analysisAlerts}
              onChange={(e) => setSettings({...settings, analysisAlerts: e.target.checked})}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="setting-item">
          <div className="setting-info">
            <h4>Dark Mode</h4>
            <p>Switch to dark theme</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.darkMode}
              onChange={(e) => setSettings({...settings, darkMode: e.target.checked})}
            />
            <span className="slider"></span>
          </label>
        </div>
      </div>
    </div>
  );
};

// Support Section - No changes needed
const SupportSection = () => {
  return (
    <div className="support-section">
      <h2>Help & Support</h2>
      
      <div className="support-grid">
        <div className="support-card">
          <HelpCircle size={32} />
          <h3>FAQ</h3>
          <p>Find answers to common questions</p>
          <button className="btn btn-secondary">View FAQ</button>
        </div>

        <div className="support-card">
          <Mail size={32} />
          <h3>Contact Support</h3>
          <p>Get help from our support team</p>
          <button className="btn btn-secondary">Contact Us</button>
        </div>

        <div className="support-card">
          <FileText size={32} />
          <h3>Documentation</h3>
          <p>Read our comprehensive guides</p>
          <button className="btn btn-secondary">View Docs</button>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;