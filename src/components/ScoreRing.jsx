import React, { useEffect, useState } from 'react';

export default function ScoreRing({ score }) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    // Reset and animate score counting up
    setAnimatedScore(0);
    const timer = setTimeout(() => {
      setAnimatedScore(score);
    }, 150);
    return () => clearTimeout(timer);
  }, [score]);

  // SVG parameters
  const radius = 80;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;
  // Calculate dash offset based on percentage
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  // Determine color theme based on score
  let strokeColor = '#ef4444'; // red
  let glowColor = 'rgba(239, 68, 68, 0.3)';
  let label = 'Needs Improvement';
  let labelClass = 'score-red';

  if (animatedScore >= 85) {
    strokeColor = '#10b981'; // green
    glowColor = 'rgba(16, 185, 129, 0.3)';
    label = 'Excellent Match';
    labelClass = 'score-green';
  } else if (animatedScore >= 60) {
    strokeColor = '#f59e0b'; // amber
    glowColor = 'rgba(245, 158, 11, 0.3)';
    label = 'Averages Match';
    labelClass = 'score-amber';
  }

  return (
    <div className="score-container">
      <div className="svg-wrapper" style={{ position: 'relative', width: '200px', height: '200px' }}>
        {/* Glow behind */}
        <div 
          className="glow-circle" 
          style={{ 
            position: 'absolute',
            top: '10px',
            left: '10px',
            width: '180px',
            height: '180px',
            borderRadius: '50%',
            boxShadow: `0 0 35px ${glowColor}`,
            pointerEvents: 'none',
            transition: 'box-shadow 0.6s ease'
          }}
        />
        
        <svg width="200" height="200" style={{ transform: 'rotate(-90deg)' }}>
          {/* Background Ring */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="transparent"
            stroke="#1e293b"
            strokeWidth={strokeWidth}
          />
          {/* Foreground Animated Ring */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="transparent"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 1.5s cubic-bezier(0.1, 0.8, 0.25, 1), stroke 0.6s ease'
            }}
          />
        </svg>

        {/* Center score details */}
        <div className="score-text-center">
          <span className="score-val">{animatedScore}</span>
          <span className="score-label">ATS Score</span>
        </div>
      </div>
      
      <div className={`score-status ${labelClass}`}>
        {label}
      </div>
    </div>
  );
}
