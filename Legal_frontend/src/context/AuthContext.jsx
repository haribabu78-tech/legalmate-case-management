// src/context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on app start
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      console.log('Logging in with email:', email);
      
      // Call FastAPI backend login endpoint
      const params = new URLSearchParams();
      params.append('username', email);
      params.append('password', password);
      
      const response = await fetch('http://localhost:8000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      });

      const data = await response.json();
      console.log('Login response:', response.status, data);

      if (response.ok) {
        // Store token for future requests
        localStorage.setItem('token', data.access_token);
        console.log('Token stored, fetching user info...');
        
        // Get user info from /api/auth/me
        const userResponse = await fetch('http://localhost:8000/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${data.access_token}`
          }
        });
        const userData = await userResponse.json();
        console.log('User data retrieved:', userData);
        
        localStorage.setItem('currentUser', JSON.stringify(userData));
        setUser(userData);
        return { success: true, user: userData };
      } else {
        const errorMsg = data.detail || 'Login failed';
        console.log('Login error:', errorMsg);
        return { success: false, error: errorMsg };
      }
    } catch (error) {
      console.error('Login exception:', error);
      return { success: false, error: error.message || 'Login failed. Please try again.' };
    }
  };

  const register = async (userData) => {
    try {
      console.log('Registering user with data:', userData);
      
      const response = await fetch('http://localhost:8000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userData.email,
          password: userData.password,
          full_name: userData.full_name,
        }),
      });

      const data = await response.json();
      console.log('Registration response:', response.status, data);

      if (response.ok) {
        // After registration, auto-login the user
        console.log('Registration successful, auto-logging in...');
        const loginResult = await login(userData.email, userData.password);
        if (loginResult.success) {
          return { success: true, user: loginResult.user };
        }
        return loginResult;
      } else {
        const errorMsg = data.detail || data.message || 'Registration failed';
        console.log('Registration error:', errorMsg);
        return { success: false, error: errorMsg };
      }
    } catch (error) {
      console.error('Registration exception:', error);
      return { success: false, error: error.message || 'Registration failed. Please try again.' };
    }
  };

  const logout = () => {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    setUser(null);
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};