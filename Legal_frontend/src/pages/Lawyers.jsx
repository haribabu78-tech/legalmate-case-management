import React, { useEffect, useState, useCallback } from "react";
import "./Lawyers.css";

const API_BASE = "http://127.0.0.1:8000/api";

// Local storage keys
const STORAGE_KEYS = {
  LAWYERS: "legal_connect_lawyers",
  LAST_UPDATED: "legal_connect_last_updated",
  TOKEN: "legal_connect_auth_token",
  CACHE_DURATION: 5 * 60 * 1000, // 5 minutes cache
};

// Get authorization token
const getAuthToken = () => {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  return token || "demo-auth-token-12345";
};

// Common fetch headers with authorization
const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  "Authorization": `Bearer ${getAuthToken()}`,
  "Accept": "application/json",
});

export default function Lawyers() {
  const [lawyers, setLawyers] = useState([]);
  const [filteredLawyers, setFilteredLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [detectingCaseType, setDetectingCaseType] = useState(false);
  const [error, setError] = useState(null);
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [activeFilterCount, setActiveFilterCount] = useState(0);
const [caseTypeResult, setCaseTypeResult] = useState("");
  const [caseTypeError, setCaseTypeError] = useState("");
  const [filters, setFilters] = useState({
    case_type: "criminal",
    area_of_law: "business law",
    city: "Mumbai",
    language: "English",
    wants_online: true,
    wants_offline: false,
    min_experience: "3",
    max_budget: "5000",
  });

  const [showRegister, setShowRegister] = useState(false);
  const [showProfile, setShowProfile] = useState(null);
  const [modalAnimation, setModalAnimation] = useState("");


  // Load lawyers from cache or API
  const loadLawyers = useCallback(async (forceRefresh = false) => {
    try {
      const cachedData = localStorage.getItem(STORAGE_KEYS.LAWYERS);
      const lastUpdated = localStorage.getItem(STORAGE_KEYS.LAST_UPDATED);
      const now = Date.now();

      // Use cache if it's fresh and not forcing refresh
      if (!forceRefresh && cachedData && lastUpdated && 
          now - parseInt(lastUpdated) < STORAGE_KEYS.CACHE_DURATION) {
        const data = JSON.parse(cachedData);
        setLawyers(data);
        setFilteredLawyers(data);
        setLoading(false);
        return;
      }

      // Otherwise fetch from API with auth headers
      setLoading(true);
      const response = await fetch(`${API_BASE}/lawyers/`, {
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch lawyers`);
      }

      const data = await response.json();
      
      // Store in local storage with timestamp
      localStorage.setItem(STORAGE_KEYS.LAWYERS, JSON.stringify(data));
      localStorage.setItem(STORAGE_KEYS.LAST_UPDATED, now.toString());
      
      setLawyers(data);
      setFilteredLawyers(data);
      setError(null);
    } catch (err) {
      console.error("Failed to load lawyers:", err);
      setError("Failed to load lawyers. Please try again.");
      
      // Try to use cached data as fallback
      const cachedData = localStorage.getItem(STORAGE_KEYS.LAWYERS);
      if (cachedData) {
        try {
          const data = JSON.parse(cachedData);
          setLawyers(data);
          setFilteredLawyers(data);
        } catch (parseError) {
          console.error("Failed to parse cached data:", parseError);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const formatCaseType = (text) => {
  if (!text) return "";
  return text.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
};


 const detectCaseType = async () => {
  try {
    setDetectingCaseType(true);
    setCaseTypeResult("");

    const response = await fetch(
      "http://127.0.0.1:8000/api/legal/case-type"
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error("Failed to detect case type");
    }

    setCaseTypeResult(data.case_type);
  } catch (err) {
    setCaseTypeResult(
      "Unable to detect case type. Please upload a document first."
    );
  } finally {
    setDetectingCaseType(false);
  }
};


  const searchLawyers = async () => {
    try {
      setSearching(true);
      setError(null);
      
      const filterData = {
        ...filters,
        min_experience: filters.min_experience ? parseInt(filters.min_experience) : 0,
        max_budget: filters.max_budget ? parseInt(filters.max_budget) : 0
      };
      
      const response = await fetch(`${API_BASE}/lawyers/search`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(filterData),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Search failed`);
      }

      const data = await response.json();
      setFilteredLawyers(data);
    } catch (err) {
      console.error("Search failed:", err);
      setError("Search failed. Please try again.");
      setFilteredLawyers([]);
    } finally {
      setSearching(false);
    }
  };

  const clearSearch = () => {
    setFilters({
      case_type: "",
      area_of_law: "",
      city: "",
      language: "",
      wants_online: true,
      wants_offline: false,
      min_experience: "",
      max_budget: "",
    });
    setFilteredLawyers(lawyers);
  };

  const openProfile = (lawyer) => {
    setModalAnimation("slideIn");
    setShowProfile(lawyer);
    document.body.style.overflow = 'hidden';
  };

  const closeProfile = () => {
    setModalAnimation("slideOut");
    setTimeout(() => {
      setShowProfile(null);
      document.body.style.overflow = 'auto';
    }, 300);
  };

  // Count active filters
  useEffect(() => {
    let count = -1;
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== '') {
        count++;
      }
    });
    setActiveFilterCount(count);
  }, [filters]);

useEffect(() => {
  if (error || registerSuccess) {
    const timer = setTimeout(() => {
      setError(null);
      setRegisterSuccess(false);
    }, 3500); // 3.5 seconds

    return () => clearTimeout(timer);
  }
}, [error, registerSuccess]);



  // Initialize on component mount
  useEffect(() => {
    loadLawyers();
  }, [loadLawyers]);

  // Available options
  const cities = [
    "Mumbai", "Delhi", "Bangalore", "Chennai", "Kolkata", 
    "Hyderabad", "Pune", "Ahmedabad", "Jaipur", "Lucknow"
  ];

  const languages = ["English", "Telugu", "Other"];
  
  const caseTypes = [
    "Criminal", "Civil", "Family", "Corporate", 
    "Property", "Labor", "Constitutional", "Tax", "Cyber"
  ];

  const areasOfLaw = [
    "Business Law", "Family Law", "Criminal Defense", 
    "Personal Injury", "Employment Law", "Real Estate",
    "Intellectual Property", "Immigration", "Bankruptcy"
  ];

  return (
    <div className="lawyer-container">
      <header className="page-header">
  <    div className="header-left-actions">
    <button
      className="detect-top-btn"
      onClick={detectCaseType}
      disabled={detectingCaseType}
    >
      {detectingCaseType ? "Detecting..." : "🔍 Detect Case Type"}
    </button>
  </div>

  <div className="header-center">
    <h1 className="header-title">
      <span className="logo-icon">⚖️</span> LegalConnect
    </h1>
    <p className="header-subtitle">
      Find Your Perfect Legal Match
    </p>
  </div>

  <div className="header-right-actions">
    <button
      className="register-top-btn"
      onClick={() => setShowRegister(true)}
    >
      👨‍⚖️ Register as Lawyer
    </button>
  </div>
</header>

{caseTypeResult && (
  <div
    className="case-type-success"
    dangerouslySetInnerHTML={{
      __html: formatCaseType(caseTypeResult),
    }}
  />
)}



      <main className="main-content">
      
        <div className="filters-card">
          <div className="filters-header">
            <h3>
              <span className="section-icon">🔍</span>
              Search Filters
              {activeFilterCount > 0 && (
                <span className="active-filter-count">{activeFilterCount} active</span>
              )}
            </h3>
          </div>

          <div className="filters-grid">
            <div className="filter-row">
              <div className="filter-group">
                <label>Case Type</label>
                <select
                  value={filters.case_type}
                  onChange={(e) => setFilters({ ...filters, case_type: e.target.value })}
                >
                  <option value="">Select Case Type</option>
                  {caseTypes.map((type) => (
                    <option key={type} value={type.toLowerCase()}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Area of Law</label>
                <select
                  value={filters.area_of_law}
                  onChange={(e) => setFilters({ ...filters, area_of_law: e.target.value })}
                >
                  <option value="">Select Area of Law</option>
                  {areasOfLaw.map((area) => (
                    <option key={area} value={area.toLowerCase()}>
                      {area}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>City</label>
                <select
                  value={filters.city}
                  onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                >
                  <option value="">Select City</option>
                  {cities.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="filter-row">
              <div className="filter-group">
                <label>Language</label>
                <select
                  value={filters.language}
                  onChange={(e) => setFilters({ ...filters, language: e.target.value })}
                >
                  <option value="">Select Language</option>
                  {languages.map((lang) => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Min Experience (Years)</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  placeholder="0"
                  value={filters.min_experience}
                  onChange={(e) => setFilters({ ...filters, min_experience: e.target.value })}
                />
              </div>

              <div className="filter-group">
                <label>Max Budget (₹)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="Any"
                  value={filters.max_budget}
                  onChange={(e) => setFilters({ ...filters, max_budget: e.target.value })}
                />
              </div>
            </div>

            

            <div className="filter-actions-row">
              <button
                className="search-btn"
                onClick={searchLawyers}
                disabled={searching}
              >
                {searching ? (
                  <>
                    <span className="spinner small"></span>
                    Searching...
                  </>
                ) : (
                  <>
                    <span className="btn-icon">🔍</span>
                    Search Lawyers
                  </>
                )}
              </button>
              <button
                className="clear-all-btn"
                onClick={clearSearch}
                disabled={activeFilterCount === 0}
              >
                <span className="btn-icon">🗑️</span>
                Clear All Filters
              </button>
            </div>
          </div>
        </div>

        <section className="lawyers-section">
          <div className="section-header">
            <h2>
              <span className="section-icon">
                {filteredLawyers.length === lawyers.length ? "👥" : "⭐"}
              </span>
              {filteredLawyers.length === lawyers.length 
                ? "All Available Lawyers" 
                : "Recommended Lawyers"}
              <span className="count-badge">{filteredLawyers.length}</span>
            </h2>
          </div>

          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading lawyers...</p>
            </div>
          ) : filteredLawyers.length === 0 ? (
            <div className="no-results">
              <div className="no-results-icon">🔍</div>
              <h3>No lawyers found</h3>
              <p>Try adjusting your search filters or clear all filters to see all available lawyers.</p>
              <div className="no-results-actions">
                <button
                  onClick={clearSearch}
                  className="action-btn primary"
                >
                  View All Lawyers
                </button>
              </div>
            </div>
          ) : (
            <div className="lawyers-grid">
              {filteredLawyers.map((lawyer) => (
                <div
                  key={lawyer.id}
                  className="lawyer-card"
                  onClick={() => openProfile(lawyer)}
                >
                  <div className="lawyer-card-header">
                    {lawyer.profile_image ? (
                      <img 
                        src={lawyer.profile_image} 
                        alt={lawyer.full_name}
                        className="lawyer-avatar-image"
                      />
                    ) : (
                      <div className="lawyer-avatar">
                        {lawyer.full_name?.charAt(0) || "L"}
                      </div>
                    )}
                    <div className="lawyer-basic-info">
                      <h3>{lawyer.full_name}</h3>
                      <div className="lawyer-meta">
                        <span className="location">
                          <span className="meta-icon">📍</span>
                          {lawyer.city}
                        </span>
                        <span className="experience">
                          <span className="meta-icon">⏳</span>
                          {lawyer.years_of_experience || 0} years
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="lawyer-rating">
                    <div className="stars">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          className={`star ${
                            star <= Math.floor(lawyer.avg_rating || 0) ? 'filled' : ''
                          }`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    <div className="rating-text">
                      <strong>{lawyer.avg_rating ? lawyer.avg_rating.toFixed(1) : "0.0"}</strong>
                      <span className="rating-count">
                        ({lawyer.rating_count || 0} ratings)
                      </span>
                    </div>
                  </div>
                  
                  <div className="lawyer-specializations">
                    <strong>Practice Areas:</strong>
                    <div className="specialty-tags">
                      {lawyer.practice_areas?.slice(0, 2).map((area, index) => (
                        <span key={index} className="specialty-tag">
                          {area}
                        </span>
                      ))}
                      {lawyer.practice_areas?.length > 2 && (
                        <span className="specialty-tag more">
                          +{lawyer.practice_areas.length - 2}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="lawyer-fees">
                    <strong>Fee Range:</strong>
                    <span className="fee-range">
                      ₹{lawyer.fee_min || 0} - ₹{lawyer.fee_max || "N/A"}
                    </span>
                  </div>
                  
                  <div className="lawyer-availability">
                    <strong>Availability:</strong>
                    <div className="availability-tags">
                      {lawyer.available_online && (
                        <span className="availability-tag online">Online</span>
                      )}
                      {lawyer.available_offline && (
                        <span className="availability-tag offline">Offline</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="lawyer-card-footer">
                    <span className="view-profile">
                      View Full Profile & Rate
                      <span className="arrow">→</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {showProfile && (
        <div className={`modal-overlay ${modalAnimation}`} onClick={closeProfile}>
          <div 
            className={`modal-content profile-modal ${modalAnimation}`} 
            onClick={(e) => e.stopPropagation()}
          >
            <ProfileModal 
              lawyer={showProfile} 
              onClose={closeProfile}
            />
          </div>
        </div>
      )}

      {showRegister && (
        <div className="modal-overlay" onClick={() => setShowRegister(false)}>
          <div 
            className="modal-content register-modal" 
            onClick={(e) => e.stopPropagation()}
          >
            <RegisterModal 
              onClose={() => {
                setShowRegister(false);
                setRegisterSuccess(true);
                setTimeout(() => loadLawyers(true), 1000);
              }}
              cities={cities}
              caseTypes={caseTypes}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function ProfileModal({ lawyer, onClose }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reason, setReason] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  const submitRating = async () => {
    if (!rating) {
      alert("Please select a rating");
      return;
    }

    try {
      setSubmitting(true);
      
      const userId = 1;
      const response = await fetch(`${API_BASE}/lawyers/rate?user_id=${userId}`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          lawyer_id: lawyer.id,
          rating: parseInt(rating),
          reason,
          comment
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to submit rating`);
      }

      setRatingSubmitted(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      console.error("Failed to submit rating:", err);
      alert("Failed to submit rating. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (ratingSubmitted) {
    return (
      <div className="rating-success">
        <div className="success-animation">
          <div className="checkmark">✓</div>
        </div>
        <h2>Rating Submitted!</h2>
        <p>Thank you for your feedback. The lawyer's rating has been updated.</p>
        <button className="close-success-btn" onClick={onClose}>
          Close
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="modal-header">
        <h2>Lawyer Profile</h2>
        <button className="modal-close-btn" onClick={onClose}>×</button>
      </div>
      
      <div className="modal-body">
        <div className="profile-header">
          {lawyer.profile_image ? (
            <img 
              src={lawyer.profile_image} 
              alt={lawyer.full_name}
              className="profile-avatar-image-large"
            />
          ) : (
            <div className="profile-avatar-large">
              {lawyer.full_name?.charAt(0) || "L"}
            </div>
          )}
          <div className="profile-info">
            <h3>{lawyer.full_name}</h3>
            <div className="profile-subtitle">
              <span className="profile-location">📍 {lawyer.city}</span>
              <span className="profile-exp">⏳ {lawyer.years_of_experience || 0} years experience</span>
            </div>
          </div>
          <div className="profile-stats">
            <div className="stat">
              <div className="stat-value">{lawyer.avg_rating ? lawyer.avg_rating.toFixed(1) : "0.0"}</div>
              <div className="stat-label">Avg Rating</div>
            </div>
            <div className="stat">
              <div className="stat-value">{lawyer.rating_count || 0}</div>
              <div className="stat-label">Total Ratings</div>
            </div>
          </div>
        </div>
        
        <div className="profile-details">
          <div className="detail-section">
            <h4><span className="detail-icon">⚖️</span> Practice Areas</h4>
            <div className="tags-list">
              {lawyer.practice_areas?.map((area, index) => (
                <span key={index} className="tag">{area}</span>
              ))}
            </div>
          </div>
          
          <div className="detail-section">
            <h4><span className="detail-icon">🗣️</span> Languages</h4>
            <div className="tags-list">
              {lawyer.languages?.map((lang, index) => (
                <span key={index} className="tag language">{lang}</span>
              ))}
            </div>
          </div>
          
          <div className="detail-section">
            <h4><span className="detail-icon">💰</span> Fee Range</h4>
            <div className="fee-display">
              <span className="fee-amount">₹{lawyer.fee_min || 0} - ₹{lawyer.fee_max || "Not specified"}</span>
            </div>
          </div>
          
          <div className="detail-section">
            <h4><span className="detail-icon">📍</span> Availability</h4>
            <div className="availability-display">
              {lawyer.available_online && (
                <span className="availability-badge online">Online Consultation Available</span>
              )}
              {lawyer.available_offline && (
                <span className="availability-badge offline">Offline Consultation Available</span>
              )}
            </div>
          </div>
          
          <div className="detail-section rating-section">
            <h4><span className="detail-icon">⭐</span> Rate This Lawyer</h4>
            <div className="rating-input">
              <div className="stars-input">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star-input ${(hoverRating || rating) >= star ? 'active' : ''}`}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    disabled={submitting}
                  >
                    ★
                  </button>
                ))}
              </div>
              <div className="rating-label">
                {rating ? `${rating} star${rating > 1 ? 's' : ''}` : "Click stars to rate"}
              </div>
            </div>
            
            <div className="rating-fields">
              <div className="form-group">
                <label>Reason for rating (optional)</label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g., Great communication, Professional, etc."
                  disabled={submitting}
                />
              </div>
              
              <div className="form-group">
                <label>Additional comments (optional)</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your detailed experience..."
                  rows="3"
                  disabled={submitting}
                />
              </div>
            </div>
            
            <button
              className="submit-rating-btn"
              onClick={submitRating}
              disabled={submitting || !rating}
            >
              {submitting ? (
                <>
                  <span className="spinner small white"></span>
                  Submitting...
                </>
              ) : 'Submit Rating'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function RegisterModal({ onClose, cities, caseTypes }) {
  const [form, setForm] = useState({
    full_name: "",
    age: "",
    email: "",
    phone: "",
    city: "",
    location: "",
    bar_council_number: "",
    years_of_experience: "",
    practice_areas: [],
    strengths: [""],
    languages: [],
    available_online: true,
    available_offline: false,
    fee_min: "",
    fee_max: "",
    about_lawyer: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    
    try {
      const languagesArray = form.languages.length > 0 ? form.languages : ["English"];
      
      const response = await fetch(`${API_BASE}/lawyers/register`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ...form,
          age: parseInt(form.age) || 0,
          years_of_experience: parseInt(form.years_of_experience) || 0,
          fee_min: parseInt(form.fee_min) || 0,
          fee_max: parseInt(form.fee_max) || 0,
          practice_areas: form.practice_areas.length > 0 ? form.practice_areas : ["General Practice"],
          languages: languagesArray,
          strengths: form.strengths.filter(s => s.trim() !== "")
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Registration failed`);
      }

      alert("Lawyer registration submitted. Pending publication.");
      onClose();
    } catch (err) {
      console.error("Registration failed:", err);
      setError("Failed to register lawyer. Please check your information and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const togglePracticeArea = (area) => {
    setForm(prev => ({
      ...prev,
      practice_areas: prev.practice_areas.includes(area)
        ? prev.practice_areas.filter(a => a !== area)
        : [...prev.practice_areas, area]
    }));
  };

  const toggleLanguage = (lang) => {
    setForm(prev => ({
      ...prev,
      languages: prev.languages.includes(lang)
        ? prev.languages.filter(l => l !== lang)
        : [...prev.languages, lang]
    }));
  };

  const addStrength = () => {
    setForm(prev => ({
      ...prev,
      strengths: [...prev.strengths, ""]
    }));
  };

  const updateStrength = (index, value) => {
    const newStrengths = [...form.strengths];
    newStrengths[index] = value;
    setForm(prev => ({ ...prev, strengths: newStrengths }));
  };

  const removeStrength = (index) => {
    setForm(prev => ({
      ...prev,
      strengths: prev.strengths.filter((_, i) => i !== index)
    }));
  };

  const languages = ["English", "Telugu", "Other"];

  return (
    <>
      <div className="modal-header">
        <h2>Register as Lawyer</h2>
        <button className="modal-close-btn" onClick={onClose}>×</button>
      </div>
      
      <div className="modal-body">
        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="register-form">
          <div className="form-section">
            <h3 className="form-section-title">Personal Information</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={form.full_name}
                  onChange={(e) => handleChange("full_name", e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Age</label>
                <input
                  type="number"
                  min="18"
                  max="100"
                  placeholder="35"
                  value={form.age}
                  onChange={(e) => handleChange("age", e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  required
                  placeholder="john.doe@example.com"
                  value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Phone *</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 9876543210"
                  value={form.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>City *</label>
                <select
                  required
                  value={form.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                >
                  <option value="">Select City</option>
                  {cities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Office Location</label>
                <input
                  type="text"
                  placeholder="Street, Area, City"
                  value={form.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Bar Council Number *</label>
                <input
                  type="text"
                  required
                  placeholder="BC/2023/12345"
                  value={form.bar_council_number}
                  onChange={(e) => handleChange("bar_council_number", e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Years of Experience *</label>
                <input
                  type="number"
                  required
                  min="0"
                  max="50"
                  placeholder="5"
                  value={form.years_of_experience}
                  onChange={(e) => handleChange("years_of_experience", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3 className="form-section-title">Professional Details</h3>
            
            <div className="form-group full-width">
  <label>Practice Areas *</label>
  <div className="pill-group">
    {caseTypes.map(area => (
      <label key={area} className="pill-option">
        <input
          type="checkbox"
          checked={form.practice_areas.includes(area)}
          onChange={() => togglePracticeArea(area)}
        />
        <span>{area}</span>
      </label>
    ))}
  </div>
</div>


            <div className="form-group">
              <label>Strengths</label>
              <div className="strengths-list">
                {form.strengths.map((strength, index) => (
                  <div key={index} className="strength-input-group">
                    <input
                      type="text"
                      placeholder="e.g., Negotiation, Litigation"
                      value={strength}
                      onChange={(e) => updateStrength(index, e.target.value)}
                    />
                    {form.strengths.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeStrength(index)}
                        className="remove-strength-btn"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addStrength}
                  className="add-strength-btn"
                >
                  + Add Strength
                </button>
              </div>
            </div>

            <div className="form-group">
  <label>Languages *</label>
  <div className="pill-group">
    {languages.map(lang => (
      <label key={lang} className="pill-option">
        <input
          type="checkbox"
          checked={form.languages.includes(lang)}
          onChange={() => toggleLanguage(lang)}
        />
        <span>{lang}</span>
      </label>
    ))}
  </div>
</div>


            <div className="form-group">
  <label>Availability *</label>
  <div className="availability-row">
    <label className="switch-option">
      <input
        type="checkbox"
        checked={form.available_online}
        onChange={e => handleChange("available_online", e.target.checked)}
      />
      <span>Online Consultation</span>
    </label>

    <label className="switch-option">
      <input
        type="checkbox"
        checked={form.available_offline}
        onChange={e => handleChange("available_offline", e.target.checked)}
      />
      <span>Offline Consultation</span>
    </label>
  </div>
</div>


            <div className="form-group">
              <label>Fee Range (₹) *</label>
              <div className="fee-range-inputs">
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="Minimum fee"
                  value={form.fee_min}
                  onChange={(e) => handleChange("fee_min", e.target.value)}
                  className="fee-input"
                />
                <span className="fee-separator">to</span>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="Maximum fee"
                  value={form.fee_max}
                  onChange={(e) => handleChange("fee_max", e.target.value)}
                  className="fee-input"
                />
              </div>
            </div>

            <div className="form-group full-width">
  <label>About Lawyer</label>
  <textarea
    rows="4"
    placeholder="Share your background, expertise, achievements, and what makes you unique..."
    value={form.about_lawyer}
    onChange={(e) => handleChange("about_lawyer", e.target.value)}
    style={{
      color: '#111827',
      backgroundColor: '#ffffff',
      border: '2px solid #e5e7eb',
      borderRadius: '10px',
      padding: '14px 16px',
      fontSize: '0.95rem',
      lineHeight: '1.5',
      fontFamily: 'inherit',
      width: '100%',
      resize: 'vertical',
      minHeight: '120px'
    }}
  />
</div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={onClose}
              className="cancel-btn"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="submit-btn"
            >
              {submitting ? (
                <>
                  <span className="spinner small white"></span>
                  Registering...
                </>
              ) : 'Register Lawyer'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}