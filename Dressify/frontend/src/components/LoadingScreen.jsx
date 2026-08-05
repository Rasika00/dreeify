import React, { useState, useEffect } from 'react';
import './LoadingScreen.css';

export default function LoadingScreen({ onComplete }) {
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    // Start fading out slightly before unmounting
    const fadeTimer = setTimeout(() => {
      setIsFading(true);
    }, 2200);

    const completeTimer = setTimeout(() => {
      onComplete();
    }, 2700);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div className={`loading-overlay ${isFading ? 'hidden' : ''}`}>
      <div className="loader-container">
        <div className="loader-ring"></div>
        <div className="loader-ring"></div>
        <div className="loader-ring"></div>
        <div className="loader-logo">DRESSIFY</div>
      </div>
      <div className="loader-text">CURATING COLLECTION...</div>
      <div className="loader-progress-bar">
        <div className="loader-progress"></div>
      </div>
    </div>
  );
}
