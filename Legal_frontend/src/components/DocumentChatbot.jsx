import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Bot, User, Clock, Volume2, VolumeX, Mic, MessageSquare, Sparkles, Zap, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './DocumentChatbot.css';

const DocumentChatbot = ({ documentId, documentName }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState(null);
  const [responseTime, setResponseTime] = useState(null);
  const [features, setFeatures] = useState([]);
  const [lastBotMessage, setLastBotMessage] = useState('');
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const chatContainerRef = useRef(null);
  const recognitionRef = useRef(null);

  // Predefined quick questions
  const quickQuestions = [
    "what is document name ?",
    "what is your purpose ?",
    "how many sections are there in ipc ?",
    "who is current user?",
    "what is the current date ?"
  ];

  // Initial welcome message
  useEffect(() => {
    setMessages([
      {
        id: 1,
        text: `👋 Hello! I'm your AI Legal Assistant. I'm currently analyzing "${documentName}". What would you like to know about this document or general legal questions?`,
        sender: 'bot',
        timestamp: new Date().toISOString(),
        type: 'welcome'
      }
    ]);
  }, [documentName]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Focus input on load
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const handleSend = async (e) => {
    e?.preventDefault();
    
    if (!input.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      text: input,
      sender: 'user',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setIsTyping(true);
    setError(null);
    
    const startTime = Date.now();

    try {
      const response = await fetch('http://localhost:8000/api/legal/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: input })
      });

      const endTime = Date.now();
      setResponseTime(endTime - startTime);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Simulate typing delay for better UX
      setTimeout(() => {
        setIsTyping(false);
        
        const botMessage = {
          id: Date.now() + 1,
          text: data.answer,
          sender: 'bot',
          timestamp: new Date().toISOString(),
          responseTime: endTime - startTime
        };
        
        setMessages(prev => [...prev, botMessage]);
        setLastBotMessage(data.answer);
        setIsLoading(false);
      }, 1500);

    } catch (error) {
      console.error('Chat error:', error);
      setIsTyping(false);
      setIsLoading(false);
      setError('Failed to get response. Please try again.');
      
      const errorMessage = {
        id: Date.now() + 1,
        text: "I apologize, but I'm having trouble processing your request. Please make sure you've uploaded a document first and try again.",
        sender: 'bot',
        timestamp: new Date().toISOString(),
        type: 'error'
      };
      
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const speakResponse = (text) => {
    if ('speechSynthesis' in window) {
      const speech = new SpeechSynthesisUtterance();
      speech.text = text;
      speech.rate = 0.9;
      speech.pitch = 1;
      speech.volume = 0.8;
      
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(speech);
    }
  };

  const handleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert('Voice recognition is not supported in your browser. Try Chrome or Edge.');
      return;
    }

    try {
      if (isListening) {
        recognitionRef.current.stop();
        setIsListening(false);
      } else {
        recognitionRef.current.start();
        setIsListening(true);
      }
    } catch (error) {
      console.error('Voice input error:', error);
      setIsListening(false);
    }
  };

  const handleVoiceOutput = () => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    } else if (lastBotMessage) {
      speakResponse(lastBotMessage);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickQuestion = (question) => {
    setInput(question);
    setTimeout(() => {
      handleSend();
    }, 100);
  };

  const clearChat = () => {
    setMessages([
      {
        id: 1,
        text: `Chat cleared. I'm ready to help you with "${documentName}". What would you like to know?`,
        sender: 'bot',
        timestamp: new Date().toISOString()
      }
    ]);
  };

  return (
    <div className="document-chatbot-container">
      {/* Chat Header */}
      <div className="chatbot-header">
        <div className="header-left">
          <motion.div 
            className="bot-avatar"
            animate={{ 
              rotate: [0, 10, -10, 10, 0],
              scale: [1, 1.1, 1, 1.1, 1]
            }}
            transition={{ 
              duration: 2, 
              repeat: Infinity,
              repeatDelay: 3 
            }}
          >
            <Bot size={20} />
          </motion.div>
          <div className="header-info">
            <h3>AI Legal Assistant</h3>
            <p>Analyzing: {documentName}</p>
          </div>
        </div>
        <div className="header-actions">
          <motion.button 
            className="icon-btn" 
            onClick={() => setIsMuted(!isMuted)}
            title={isMuted ? "Unmute voice" : "Mute voice"}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </motion.button>
          <motion.button 
            className="icon-btn clear-btn"
            onClick={clearChat}
            title="Clear chat"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            Clear
          </motion.button>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="chat-messages" ref={chatContainerRef}>
        <AnimatePresence>
          {messages.map((message, index) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              transition={{ 
                duration: 0.3,
                delay: index * 0.05
              }}
              className={`message ${message.sender}`}
            >
              <div className="message-avatar">
                {message.sender === 'bot' ? (
                  <div className="avatar-bot">
                    <Bot size={16} />
                  </div>
                ) : (
                  <div className="avatar-user">
                    <User size={16} />
                  </div>
                )}
              </div>
              <div className="message-content">
                <div className="message-text">
                  {message.text.split('\n').map((line, i) => (
                    <React.Fragment key={i}>
                      {line}
                      {i < message.text.split('\n').length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </div>
                <div className="message-meta">
                  <span className="timestamp">
                    {new Date(message.timestamp).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </span>
                  {message.responseTime && (
                    <motion.span 
                      className="response-time"
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                    >
                      <Clock size={12} />
                      {message.responseTime}ms
                    </motion.span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="message bot"
            >
              <div className="message-avatar">
                <div className="avatar-bot">
                  <Bot size={16} />
                </div>
              </div>
              <div className="message-content">
                <div className="typing-indicator">
                  <motion.span
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                  />
                  <motion.span
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                  />
                  <motion.span
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Questions */}
      {messages.length <= 2 && (
        <motion.div 
          className="quick-questions"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <p className="quick-questions-label">Try asking:</p>
          <div className="quick-questions-grid">
            {quickQuestions.map((question, index) => (
              <motion.button
                key={index}
                className="quick-question-btn"
                onClick={() => handleQuickQuestion(question)}
                disabled={isLoading}
                title={question}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                {question}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            className="error-message"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <p>{error}</p>
            <button onClick={() => setError(null)}>Dismiss</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Area */}
      <form className="chat-input-area" onSubmit={handleSend}>
        <div className="input-wrapper">
          <div className="text-input-container">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your question or use voice input..."
              disabled={isLoading}
              rows="1"
              className="chat-textarea"
            />
            <div className="input-hint">
              Press Enter to send • Shift+Enter for new line
            </div>
          </div>
          
          <div className="input-actions">
            <motion.button
              type="button"
              className="voice-output-btn"
              onClick={handleVoiceOutput}
              disabled={!lastBotMessage}
              title="Toggle voice output"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Volume2 size={20} />
            </motion.button>
            
            <motion.button
              type="button"
              className={`voice-btn ${isListening ? 'listening' : ''}`}
              onClick={handleVoiceInput}
              disabled={isLoading}
              title="Voice input"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Mic size={20} />
              {isListening && <div className="pulse-ring"></div>}
            </motion.button>
            
            <motion.button
              type="submit"
              className="send-btn"
              disabled={!input.trim() || isLoading}
              title="Send message"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              {isLoading ? (
                <div className="spinner"></div>
              ) : (
                <Send size={20} />
              )}
            </motion.button>
          </div>
        </div>
        
        <div className="input-footer">
          <span className="document-info">
            📄 Analyzing: <strong>{documentName}</strong>
          </span>
          <span className="hint">
            I'll answer based on the last uploaded document
          </span>
        </div>
      </form>
    </div>
  );
};

export default DocumentChatbot;