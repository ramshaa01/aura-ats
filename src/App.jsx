import React, { useState, useEffect } from 'react';
import { FileText, Briefcase, Settings2, UploadCloud, ChevronRight, Activity, Zap, FileSearch, Sparkles } from 'lucide-react';
import './index.css';
import './App.css';

import ScoreRing from './components/ScoreRing';
import SectionCard from './components/SectionCard';
import BulletFixer from './components/BulletFixer';
import LoginPage from './components/LoginPage';
import { analyzeResume } from './services/analyzer';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [resumeText, setResumeText] = useState('');
  const [jobDescriptionText, setJobDescriptionText] = useState('');
  
  // Settings State
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [connectionMode, setConnectionMode] = useState('demo'); // 'demo', 'proxy', 'direct'
  
  // Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  // Load saved settings
  useEffect(() => {
    const savedKey = localStorage.getItem('aura_api_key');
    const savedMode = localStorage.getItem('aura_conn_mode');
    if (savedKey) setApiKey(savedKey);
    if (savedMode) setConnectionMode(savedMode);
  }, []);

  const saveSettings = (key, mode) => {
    localStorage.setItem('aura_api_key', key);
    localStorage.setItem('aura_conn_mode', mode);
  };

  const handleAnalyze = async () => {
    if (!resumeText.trim()) {
      setError("Please paste or upload a resume to analyze.");
      return;
    }
    
    setError('');
    setIsAnalyzing(true);
    
    try {
      const data = await analyzeResume({
        resumeText,
        jobDescriptionText,
        apiKey,
        connectionMode
      });
      setResults(data);
    } catch (err) {
      setError(err.message || "Failed to analyze resume. Please check your connection and API key.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!isLoggedIn) {
    return <LoginPage onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <>
      <div className="glow-bg"></div>
      <div className="app-container">
        
        <header className="app-header">
          <div className="header-logo-group">
            <Zap className="logo-icon" size={32} />
            <h1 className="app-title">Aura ATS</h1>
          </div>
          <div className="header-actions">
            <button 
              className={`api-settings-toggle ${showSettings ? 'active' : ''}`}
              onClick={() => setShowSettings(!showSettings)}
            >
              <Settings2 size={16} />
              <span>Settings</span>
            </button>
          </div>
        </header>

        <main className="app-workspace">
          
          {/* LEFT PANEL - INPUTS */}
          <section className="input-panel">
            {showSettings && (
              <div className="api-settings-panel">
                <div className="settings-input-group">
                  <label>Connection Mode</label>
                  <select 
                    className="settings-select"
                    value={connectionMode} 
                    onChange={(e) => {
                      setConnectionMode(e.target.value);
                      saveSettings(apiKey, e.target.value);
                    }}
                  >
                    <option value="demo">Demo Mode (High-Fidelity Mock)</option>
                    <option value="proxy">Local Vite Proxy (Safe for Dev)</option>
                    <option value="direct">Direct Call (May need CORS ext.)</option>
                  </select>
                </div>
                {connectionMode !== 'demo' && (
                  <div className="settings-input-group">
                    <label>Anthropic API Key</label>
                    <input 
                      type="password" 
                      className="settings-input"
                      placeholder="sk-ant-..."
                      value={apiKey}
                      onChange={(e) => {
                        setApiKey(e.target.value);
                        saveSettings(e.target.value, connectionMode);
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            <div className="glass-card">
              <div className="card-title-group">
                <FileText className="card-title-icon" size={20} />
                <h2>Resume Input</h2>
              </div>
              
              <div className="file-upload-zone">
                <UploadCloud className="upload-icon" size={28} />
                <span className="upload-text">Paste text below, or <span className="upload-text-highlight">Upload PDF/DOCX</span> (Coming soon)</span>
              </div>

              <div className="textarea-wrapper">
                <textarea 
                  className="modern-textarea" 
                  placeholder="Paste your full resume text here..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                />
              </div>
            </div>

            <div className="glass-card">
              <div className="card-title-group">
                <Briefcase className="card-title-icon" size={20} />
                <h2>Job Description (Optional)</h2>
              </div>
              <div className="textarea-wrapper">
                <textarea 
                  className="modern-textarea jd-height" 
                  placeholder="Paste the target job description to get a match score and keyword gap analysis..."
                  value={jobDescriptionText}
                  onChange={(e) => setJobDescriptionText(e.target.value)}
                />
              </div>
              
              {error && (
                <div className="warning-item severity-red" style={{ marginBottom: '1rem' }}>
                  <Activity className="warning-icon severity-red" size={16} />
                  <span>{error}</span>
                </div>
              )}

              <button 
                className="btn-analyze" 
                onClick={handleAnalyze} 
                disabled={isAnalyzing}
              >
                {isAnalyzing ? (
                  <>
                    <Activity className="spinner" size={20} />
                    <span>Analyzing Resume...</span>
                  </>
                ) : (
                  <>
                    <Activity size={20} />
                    <span>Run ATS Scan</span>
                  </>
                )}
              </button>
            </div>
          </section>

          {/* RIGHT PANEL - RESULTS */}
          <section className="results-panel">
            {!results && !isAnalyzing ? (
              <div className="glass-card empty-state">
                <FileSearch className="empty-state-icon" size={64} />
                <div className="empty-state-text">
                  <h3>Awaiting Analysis</h3>
                  <p>Paste your resume and click 'Run ATS Scan' to receive a detailed breakdown of your ATS score, missing keywords, and AI-powered bullet improvements.</p>
                </div>
              </div>
            ) : isAnalyzing ? (
              <div className="glass-card empty-state">
                <Activity className="empty-state-icon text-primary" size={64} />
                <div className="empty-state-text">
                  <h3>Scanning Resume...</h3>
                  <p>Our AI is parsing structure, extracting keywords, and evaluating formatting against modern ATS criteria.</p>
                </div>
              </div>
            ) : results ? (
              <>
                {/* Score & Overview Card */}
                <div className="glass-card analysis-overview-card">
                  <ScoreRing score={results.atsScore} />
                  
                  <div className="verdict-info">
                    <div className={`verdict-badge ${results.verdict.status.toLowerCase().replace(' ', '-')}`}>
                      {results.verdict.status}
                    </div>
                    <div>
                      <h4 className="verdict-title">Recruiter Reasoning</h4>
                      <p className="verdict-text">{results.verdict.reasoning}</p>
                    </div>
                  </div>
                </div>

                {/* Keyword Gap Analysis */}
                <div className="glass-card">
                  <div className="card-title-group">
                    <Activity className="card-title-icon" size={20} />
                    <h2>Keyword Analysis</h2>
                  </div>
                  <div className="keywords-split">
                    <div className="keywords-col">
                      <span className="keywords-col-title match">Found Keywords</span>
                      <div className="keyword-tags-container">
                        {results.keywordGap.matching.length > 0 ? (
                          results.keywordGap.matching.map((kw, i) => (
                            <span key={i} className="keyword-tag match">{kw}</span>
                          ))
                        ) : (
                          <span className="keyword-empty">No significant matching keywords found.</span>
                        )}
                      </div>
                    </div>
                    <div className="keywords-col">
                      <span className="keywords-col-title missing">Missing Keywords</span>
                      <div className="keyword-tags-container">
                        {results.keywordGap.missing.length > 0 ? (
                          results.keywordGap.missing.map((kw, i) => (
                            <span key={i} className="keyword-tag missing">{kw}</span>
                          ))
                        ) : (
                          <span className="keyword-empty">Great job! All key terms are present.</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section Feedback */}
                <div className="glass-card">
                  <div className="card-title-group">
                    <FileText className="card-title-icon" size={20} />
                    <h2>Section Breakdown</h2>
                  </div>
                  <div className="section-cards-list">
                    {Object.entries(results.sections).map(([key, data]) => (
                      <SectionCard key={key} title={key.charAt(0).toUpperCase() + key.slice(1)} data={data} />
                    ))}
                  </div>
                </div>

                {/* Formatting Warnings */}
                {results.formattingWarnings && results.formattingWarnings.length > 0 && (
                  <div className="glass-card">
                    <div className="card-title-group">
                      <Activity className="card-title-icon" size={20} />
                      <h2>Formatting Flags</h2>
                    </div>
                    <div className="warnings-list">
                      {results.formattingWarnings.map((warn, i) => (
                        <div key={i} className={`warning-item severity-${warn.severity}`}>
                          <ChevronRight className={`warning-icon severity-${warn.severity}`} size={16} />
                          <span>{warn.message}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Verbs Audit */}
                <div className="glass-card">
                  <div className="card-title-group">
                    <Zap className="card-title-icon" size={20} />
                    <h2>Action Verb Audit</h2>
                  </div>
                  <div className="verbs-box">
                    <p className="verbs-audit-feedback">{results.actionVerbs.feedback}</p>
                    <div style={{ overflowX: 'auto' }}>
                      <table className="verbs-table">
                        <thead>
                          <tr>
                            <th>Weak Verb</th>
                            <th>Count</th>
                            <th>Power Alternatives</th>
                          </tr>
                        </thead>
                        <tbody>
                          {results.actionVerbs.weakVerbs.map((verbItem, i) => (
                            <tr key={i}>
                              <td><span className="weak-verb-tag">{verbItem.verb}</span></td>
                              <td className="verb-count">{verbItem.count}</td>
                              <td>
                                <div className="verb-alternatives">
                                  {verbItem.alternatives.map((alt, j) => (
                                    <span key={j} className="alt-tag">{alt}</span>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Bullet Rewrites */}
                <div className="glass-card">
                  <div className="card-title-group">
                    <Sparkles className="card-title-icon" size={20} />
                    <h2>Bullet Optimization</h2>
                  </div>
                  <p className="verbs-audit-feedback" style={{ marginBottom: '1.25rem' }}>
                    Review our AI suggestions for weak bullets and use the "Fix with AI" tool to further quantify your achievements.
                  </p>
                  <div className="bullet-fix-list">
                    {results.bulletRewrites.map((bullet, i) => (
                      <BulletFixer 
                        key={i} 
                        bullet={bullet} 
                        apiKey={apiKey}
                        connectionMode={connectionMode}
                        jobDescriptionText={jobDescriptionText}
                      />
                    ))}
                  </div>
                </div>
              </>
            ) : null}
          </section>

        </main>
        <footer className="app-footer">
          <p>Built with React & Vanilla CSS. AI powered by Anthropic.</p>
        </footer>
      </div>
    </>
  );
}

export default App;
