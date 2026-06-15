import React, { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

export default function SectionCard({ title, data }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!data) return null;

  const { status, feedback, suggestions } = data;

  const getStatusConfig = () => {
    switch (status) {
      case 'strong':
        return {
          icon: <CheckCircle className="status-icon text-strong" size={18} />,
          badgeClass: 'badge-strong',
          label: 'Strong'
        };
      case 'improve':
        return {
          icon: <AlertTriangle className="status-icon text-improve" size={18} />,
          badgeClass: 'badge-improve',
          label: 'Needs Work'
        };
      case 'missing':
      default:
        return {
          icon: <XCircle className="status-icon text-missing" size={18} />,
          badgeClass: 'badge-missing',
          label: 'Missing'
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div className={`section-card ${isOpen ? 'open' : ''}`}>
      <div className="section-card-header" onClick={() => setIsOpen(!isOpen)}>
        <div className="section-card-title-group">
          {config.icon}
          <span className="section-title">{title}</span>
        </div>
        <div className="section-card-actions">
          <span className={`status-badge ${config.badgeClass}`}>{config.label}</span>
          {isOpen ? <ChevronUp size={20} className="arrow-icon" /> : <ChevronDown size={20} className="arrow-icon" />}
        </div>
      </div>

      {isOpen && (
        <div className="section-card-body">
          <p className="feedback-text">{feedback}</p>
          {suggestions && suggestions.length > 0 && (
            <div className="suggestions-list-container">
              <span className="suggestions-header">Action Items:</span>
              <ul className="suggestions-list">
                {suggestions.map((sug, idx) => (
                  <li key={idx} className="suggestion-item">
                    <span className="dot">•</span>
                    <span className="suggestion-content">{sug}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
