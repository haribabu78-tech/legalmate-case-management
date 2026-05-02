import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, Navigation, AlertCircle, CheckCircle } from 'lucide-react';
import emailjs from 'emailjs-com';
import './Contact.css';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    location: '',
    problemType: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const problemTypes = [
    'Technical Issue',
    'Feature Request',
    'Document Analysis Problem',
    'Account Issue',
    'General Inquiry',
    'Bug Report',
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setIsGettingLocation(true);
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        
        // Reverse geocoding to get address
        fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`)
          .then(response => response.json())
          .then(data => {
            const location = `${data.city}, ${data.countryName}`;
            setFormData(prev => ({
              ...prev,
              location: location
            }));
            setIsGettingLocation(false);
          })
          .catch(() => {
            // Fallback to coordinates if reverse geocoding fails
            setFormData(prev => ({
              ...prev,
              location: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
            }));
            setIsGettingLocation(false);
          });
      },
      (error) => {
        console.error('Error getting location:', error);
        let errorMessage = 'Unable to get your location. ';
        
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMessage += 'Please allow location access or enter manually.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage += 'Location information is unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage += 'Location request timed out.';
            break;
          default:
            errorMessage += 'An unknown error occurred.';
        }
        
        alert(errorMessage);
        setIsGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setIsSubmitting(true);
  setSubmitStatus(null);

  try {
    const templateParams = {
      from_name: formData.name,
      from_email: formData.email,
      user_location: formData.location || 'Not provided',
      problem_type: formData.problemType,
      message: formData.message,
      timestamp: new Date().toLocaleString()
    };

    const autoReplyParams = {
        from_name: formData.name,
        problem_type: formData.problemType,
        message: formData.message,
        timestamp: new Date().toLocaleString(),
        to_email: formData.email    // Send to the user who filled the form
      };
      
    // REPLACE THESE WITH YOUR ACTUAL CREDENTIALS
    await emailjs.send(
        'service_b1c2d3',        // Your Service ID from the test
        'template_6t6rxev',  // Replace with your EmailJS template ID
        templateParams,
        'QaESqdUremk0ik9YB' // Replace with your EmailJS public key
      );

    setSubmitStatus('success');
    setFormData({ name: '', email: '', location: '', problemType: '', message: '' });

  } catch (error) {
    console.error('EmailJS Error:', error);
    setSubmitStatus('error');
  } finally {
    setIsSubmitting(false);
  }
};

  return (
    <div className="contact-page">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="page-header3"
        >
          <h1>Contact Us</h1>
          <p>Get in touch with our team for support and inquiries. We're here to help!</p>
        </motion.div>

        <div className="contact-content">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="contact-info"
          >
            <h2>Get In Touch</h2>
            <p className="contact-description">
              Have questions about our AI legal analysis platform? Need support with document processing? 
              Reach out to our team and we'll get back to you shortly.
            </p>
            
            <div className="contact-methods">
              <div className="contact-method">
                <div className="contact-icon">
                  <Mail size={24} />
                </div>
                <div>
                  <h3>Email</h3>
                  <p>support@legalai.com</p>
                  <span>We reply within 48 hours</span>
                </div>
              </div>
              
              <div className="contact-method">
                <div className="contact-icon">
                  <Phone size={24} />
                </div>
                <div>
                  <h3>Phone</h3>
                  <p>+91 9493193475</p>
                  <span>Mon-Fri, 11AM-5PM </span>
                </div>
              </div>
              
              <div className="contact-method">
                <div className="contact-icon">
                  <MapPin size={24} />
                </div>
                <div>
                  <h3>Location</h3>
                  <p>Chitalavalasa, Vizianagaram</p>
                  <span>Visit our Place</span>
                </div>
              </div>
            </div>

            <div className="support-info">
              <h3>Quick Support</h3>
              <ul>
                <li>✓ Document analysis issues</li>
                <li>✓ Account Login issues</li>
                <li>✓ Feature requests</li>
                <li>✓ Technical support</li>
                <li>✓ Document inquiries</li>
              </ul>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="contact-form-container"
          >
            <div className="form-header">
              <h2>Send us a Message</h2>
              <p>Fill out the form below and we'll contact you shortly</p>
            </div>

            {submitStatus === 'success' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="alert alert-success"
              >
                <CheckCircle size={20} />
                <div>
                  <strong>Message Sent Successfully!</strong>
                  <p>Thank you for contacting us. We have received your message and will get back to you shortly.</p>
                </div>
              </motion.div>
            )}

            {submitStatus === 'error' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="alert alert-error"
              >
                <AlertCircle size={20} />
                <div>
                  <strong>Failed to Send Message</strong>
                  <p>Please try again later or contact us directly at support@legalai.com</p>
                </div>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="contact-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">Full Name *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Enter your full name"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="email">Email Address *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="your.email@example.com"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="problemType">What can we help you with? *</label>
                <select
                  id="problemType"
                  name="problemType"
                  value={formData.problemType}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select an option</option>
                  {problemTypes.map((type, index) => (
                    <option key={index} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="location">
                  Your Location 
                  <span className="optional">(optional)</span>
                </label>
                <div className="location-input-group">
                  <input
                    type="text"
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Enter your location or use current location"
                  />
                  <button
                    type="button"
                    className="location-btn"
                    onClick={getCurrentLocation}
                    disabled={isGettingLocation}
                  >
                    <Navigation size={18} />
                    {isGettingLocation ? 'Getting...' : 'Current'}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="message">Message *</label>
                <textarea
                  id="message"
                  name="message"
                  rows="6"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  placeholder="Please describe your issue or inquiry in detail. The more information you provide, the better we can assist you."
                ></textarea>
                <div className="char-count">
                  {formData.message.length}/500 characters
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-large submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="spinner"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    Send Message
                    <Send size={20} />
                  </>
                )}
              </button>

              <div className="form-footer">
                <p>
                  * Required fields. By submitting this form, you agree to our privacy policy 
                  and terms of service.
                </p>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Contact;