import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Star, MapPin, Clock, Award, Search, Filter, 
  Video, MessageCircle, Calendar, Shield, TrendingUp,
  Building, Heart, Scale, Home, Briefcase, UserCheck
} from 'lucide-react';
import { lawyerAPI } from '../services/api';
import './Lawyers.css';

const Lawyers = () => {
  const [selectedSpecialty, setSelectedSpecialty] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [experienceFilter, setExperienceFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [priceRange, setPriceRange] = useState([0, 5000]);
  const [selectedLawyer, setSelectedLawyer] = useState(null);
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load lawyers from API
  useEffect(() => {
    const fetchLawyers = async () => {
      try {
        setLoading(true);
        console.log('Fetching lawyers from backend...');
        const data = await lawyerAPI.getAllLawyers();
        console.log('Lawyers fetched:', data);
        setLawyers(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching lawyers:', err);
        setError(err.message);
        // Fallback to empty array if API fails
        setLawyers([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchLawyers();
  }, []);

  // Specialties configuration
  const specialties = [
    { id: 'criminal', name: 'Criminal Law', icon: '⚔️', color: 'bg-red-100 text-red-800' },
    { id: 'corporate', name: 'Corporate Law', icon: '🏢', color: 'bg-blue-100 text-blue-800' },
    { id: 'family', name: 'Family Law', icon: '❤️', color: 'bg-pink-100 text-pink-800' },
    { id: 'property', name: 'Property Law', icon: '🏠', color: 'bg-green-100 text-green-800' },
    { id: 'civil', name: 'Civil Law', icon: '⚖️', color: 'bg-purple-100 text-purple-800' },
    { id: 'labor', name: 'Labor Law', icon: '👨‍💼', color: 'bg-orange-100 text-orange-800' }
  ];

  const aiRecommendations = [
    {
      caseType: 'Contract Dispute',
      recommendedSpecialty: 'corporate',
      riskLevel: 'high',
      message: 'Based on your document analysis, we recommend Corporate Law experts for contract breach issues.'
    },
    {
      caseType: 'Property Agreement',
      recommendedSpecialty: 'property',
      riskLevel: 'medium',
      message: 'Your property document contains complex clauses. Property law specialists can help.'
    }
  ];

  // Filter lawyers based on criteria
  const filteredLawyers = lawyers.filter(lawyer => {
    const matchesSpecialty = selectedSpecialty === 'all' || lawyer.specialization === selectedSpecialty;
    const matchesSearch = lawyer.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         lawyer.specialization?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         lawyer.city?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesExperience = experienceFilter === 'all' || 
                             (experienceFilter === 'junior' && lawyer.experience < 5) ||
                             (experienceFilter === 'mid' && lawyer.experience >= 5 && lawyer.experience < 10) ||
                             (experienceFilter === 'senior' && lawyer.experience >= 10);
    const matchesAvailability = availabilityFilter === 'all';
    const matchesPrice = (lawyer.consultation_fee || 0) >= priceRange[0] && (lawyer.consultation_fee || 0) <= priceRange[1];

    return matchesSpecialty && matchesSearch && matchesExperience && matchesAvailability && matchesPrice;
  });

  const getSpecialtyIcon = (specialtyId) => {
    return specialties.find(s => s.id === specialtyId)?.icon || '⚖️';
  };

  const getSpecialtyColor = (specialtyId) => {
    return specialties.find(s => s.id === specialtyId)?.color || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="lawyers-page">
      <div className="container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="page-header"
        >
          <br>
          </br><br></br><br></br>
          <h1>Verified Legal Experts</h1>
          <p style={{ color: 'green' }}>Connect with experienced lawyers specialized in various legal domains</p>
        </motion.div>

        {/* AI Recommendations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="ai-recommendations"
        >
          <h3>🤖 AI-Powered Recommendations</h3>
          <div className="recommendations-grid">
            {aiRecommendations.map((rec, index) => (
              <div key={index} className="recommendation-card">
                <div className="recommendation-header">
                  <span className={`risk-badge ${rec.riskLevel}`}>
                    {rec.riskLevel === 'high' ? '🔴 High Risk' : '🟡 Medium Risk'}
                  </span>
                  <span className="case-type">{rec.caseType}</span>
                </div>
                <p>{rec.message}</p>
                <button 
                  className="btn btn-sm btn-outline"
                  onClick={() => setSelectedSpecialty(rec.recommendedSpecialty)}
                >
                  Show {specialties.find(s => s.id === rec.recommendedSpecialty)?.name} Experts
                </button>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="filters-section"
        >
          <div className="search-bar">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search lawyers, specialties, or locations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filters-grid">
            <div className="filter-group">
              <label>Specialty</label>
              <select 
                value={selectedSpecialty} 
                onChange={(e) => setSelectedSpecialty(e.target.value)}
              >
                <option value="all">All Specialties</option>
                {specialties.map(spec => (
                  <option key={spec.id} value={spec.id}>
                    {spec.icon} {spec.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Experience</label>
              <select 
                value={experienceFilter} 
                onChange={(e) => setExperienceFilter(e.target.value)}
              >
                <option value="all">All Experience</option>
                <option value="junior">Junior (0-5 years)</option>
                <option value="mid">Mid (5-10 years)</option>
                <option value="senior">Senior (10+ years)</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Availability</label>
              <select 
                value={availabilityFilter} 
                onChange={(e) => setAvailabilityFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="online">🟢 Online</option>
                <option value="offline">🔴 Offline</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Fee Range: ₹{priceRange[0]} - ₹{priceRange[1]}</label>
              <input
                type="range"
                min="0"
                max="5000"
                step="500"
                value={priceRange[1]}
                onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
              />
            </div>
          </div>

          {/* Specialty Quick Filters */}
          
        </motion.div>

        {/* Lawyers Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lawyers-section"
        >
          <div className="section-header">
            <h2>Available Lawyers ({filteredLawyers.length})</h2>
            <div className="sort-options">
              <span>Sort by:</span>
              <select>
                <option>Rating (High to Low)</option>
                <option>Experience</option>
                <option>Price (Low to High)</option>
                <option>Response Time</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading lawyers...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <p>Error loading lawyers: {error}</p>
            </div>
          ) : filteredLawyers.length === 0 ? (
            <div className="empty-state">
              <p>No lawyers found matching your criteria</p>
            </div>
          ) : (
          <div className="lawyers-grid">
            <AnimatePresence>
              {filteredLawyers.map((lawyer, index) => (
                <motion.div
                  key={lawyer.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                  className="lawyer-card"
                >
                  {/* Header */}
                  <div className="lawyer-header">
                    <div className="lawyer-avatar">
                      <Users size={32} />
                      {lawyer.verified && (
                        <div className="verified-badge" title="Verified Lawyer">
                          <Shield size={12} />
                        </div>
                      )}
                    </div>
                    <div className="lawyer-info">
                      <h3>{lawyer.name}</h3>
                      <div className="specialty-badge">
                        <span className={getSpecialtyColor(lawyer.specialization || lawyer.specialty)}>
                          {getSpecialtyIcon(lawyer.specialization || lawyer.specialty)} {lawyer.specialization || lawyer.specialty}
                        </span>
                      </div>
                      <div className={`availability ${lawyer.availability || 'online'}`}>
                        {lawyer.availability === 'offline' ? '🔴 Offline' : '🟢 Online'}
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="lawyer-stats">
                    <div className="stat">
                      <Award size={16} />
                      <span>{lawyer.experience}+ years</span>
                    </div>
                    <div className="stat">
                      <Star size={16} />
                      <span>{lawyer.rating} ({lawyer.reviews} reviews)</span>
                    </div>
                    <div className="stat">
                      <MapPin size={16} />
                      <span>{lawyer.location}</span>
                    </div>
                    <div className="stat">
                      <Clock size={16} />
                      <span>Response: {lawyer.responseTime}</span>
                    </div>
                    <div className="stat">
                      <TrendingUp size={16} />
                      <span>{lawyer.successRate}% Success Rate</span>
                    </div>
                  </div>

                  {/* Expertise */}
                  <div className="expertise-tags">
                    {(lawyer.expertise || []).map((exp, idx) => (
                      <span key={idx} className="expertise-tag">{exp}</span>
                    ))}
                  </div>

                  {/* Languages */}
                  <div className="languages">
                    <strong>Languages: </strong>
                    {(lawyer.languages || []).join(', ')}
                  </div>

                  {/* Fee */}
                  <div className="fee-section">
                    <div className="fee">₹{lawyer.consultation_fee || lawyer.fee || 0}/consultation</div>
                    <div className="cases-handled">{lawyer.cases || 0} cases handled</div>
                  </div>

                  {/* Actions */}
                  <div className="lawyer-actions">
                    <button className="btn btn-primary">
                      <Video size={16} />
                      Book Consultation
                    </button>
                    <button className="btn btn-secondary">
                      <MessageCircle size={16} />
                      Chat
                    </button>
                    <button className="btn btn-outline">
                      <Calendar size={16} />
                      Schedule
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          )}
        </motion.div>

        {/* AI Chat Assistant */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="ai-assistant"
        >
          <div className="assistant-card">
            <div className="assistant-header">
              <div className="ai-avatar">🤖</div>
              <div>
                <h4>AI Legal Assistant</h4>
                <p>Need help finding the right lawyer?</p>
              </div>
            </div>
            <div className="assistant-questions">
              <button className="question-chip">
                "I need a property dispute lawyer under ₹2000/hr"
              </button>
              <button className="question-chip">
                "Find corporate lawyers available now"
              </button>
              <button className="question-chip">
                "Best rated family lawyers in my city"
              </button>
            </div>
            <button className="btn btn-primary">
              <MessageCircle size={16} />
              Chat with AI Assistant
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Lawyers;