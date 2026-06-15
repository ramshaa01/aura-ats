import React, { useState } from 'react';
import { Zap, ArrowRight, User } from 'lucide-react';

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    if (email && password) {
      onLogin(); // Simulate login success
    }
  };

  return (
    <div className="login-page-container">
      <div className="glow-bg-login"></div>
      
      <div className="login-card-wrapper">
        <div className="login-header">
          <Zap className="login-logo-icon" size={48} />
          <h1 className="login-app-title">Aura ATS</h1>
          <p className="login-subtitle">AI-Powered Resume Analyzer</p>
        </div>

        <div className="login-glass-card">
          <h2 className="login-card-title">Welcome Back</h2>
          <p className="login-card-desc">Sign in to sync your saved resumes and API configurations.</p>
          
          <form className="login-form" onSubmit={handleLogin}>
            <div className="login-input-group">
              <label>Email Address</label>
              <input 
                type="email" 
                className="login-input" 
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="login-input-group">
              <label>Password</label>
              <input 
                type="password" 
                className="login-input" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-primary-login">
              Sign In
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="login-divider">
            <span>OR</span>
          </div>

          <button type="button" className="btn-secondary-login" onClick={onLogin}>
            <User size={18} />
            Continue as Guest
          </button>
          
        </div>
      </div>
    </div>
  );
}
