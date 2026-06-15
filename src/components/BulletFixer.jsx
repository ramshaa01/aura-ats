import React, { useState } from 'react';
import { Sparkles, Copy, Check, Edit2, Loader2, ArrowRight } from 'lucide-react';
import { rewriteBulletWithAI } from '../services/analyzer';

export default function BulletFixer({ bullet, apiKey, connectionMode, jobDescriptionText }) {
  const [suggestion, setSuggestion] = useState(bullet.suggested);
  const [isFixing, setIsFixing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [tempText, setTempText] = useState(bullet.suggested);

  const handleFixWithAI = async () => {
    setIsFixing(true);
    try {
      const fixedText = await rewriteBulletWithAI({
        bulletText: bullet.original,
        jobDescriptionText,
        apiKey,
        connectionMode
      });
      setSuggestion(fixedText);
      setTempText(fixedText);
    } catch (err) {
      console.error(err);
      alert("AI rewrite failed. Please check your API key or connection mode settings.");
    } finally {
      setIsFixing(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(suggestion);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const saveManualEdit = () => {
    setSuggestion(tempText);
    setIsEditing(false);
  };

  return (
    <div className="bullet-fix-card">
      <div className="bullet-original-section">
        <span className="bullet-badge-label original">Original Bullet</span>
        <p className="bullet-text-content">{bullet.original}</p>
      </div>

      <div className="bullet-critique-section">
        <span className="bullet-critique-header">Critique:</span>
        <p className="bullet-critique-content">{bullet.critique}</p>
      </div>

      <div className="bullet-suggested-section">
        <div className="suggested-header-row">
          <span className="bullet-badge-label suggested">Suggested Alternative</span>
          <div className="suggested-actions">
            <button 
              className="action-btn ai-btn" 
              onClick={handleFixWithAI}
              disabled={isFixing}
              title="Regenerate bullet with AI optimization"
            >
              {isFixing ? <Loader2 className="spinner" size={14} /> : <Sparkles size={14} />}
              <span>{isFixing ? "Improving..." : "Fix with AI"}</span>
            </button>
            <button 
              className="action-btn icon-btn" 
              onClick={() => setIsEditing(!isEditing)}
              title="Edit suggestion manually"
            >
              <Edit2 size={14} />
            </button>
            <button 
              className="action-btn icon-btn copy-btn" 
              onClick={handleCopy}
              title="Copy to clipboard"
            >
              {copied ? <Check className="text-strong" size={14} /> : <Copy size={14} />}
            </button>
          </div>
        </div>

        {isEditing ? (
          <div className="inline-edit-container">
            <textarea 
              className="edit-textarea" 
              value={tempText} 
              onChange={(e) => setTempText(e.target.value)}
              rows={3}
            />
            <div className="inline-edit-buttons">
              <button className="btn-save" onClick={saveManualEdit}>Save</button>
              <button className="btn-cancel" onClick={() => { setTempText(suggestion); setIsEditing(false); }}>Cancel</button>
            </div>
          </div>
        ) : (
          <p className="bullet-text-content suggested-text">{suggestion}</p>
        )}
      </div>
    </div>
  );
}
