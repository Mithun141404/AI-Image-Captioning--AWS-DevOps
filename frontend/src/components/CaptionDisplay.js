import React, { useState, useEffect } from 'react';

function CaptionDisplay({ caption }) {
  const [displayedText, setDisplayedText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  // Typewriter effect
  useEffect(() => {
    if (caption && currentIndex < caption.length) {
      const timer = setTimeout(() => {
        setDisplayedText(caption.slice(0, currentIndex + 1));
        setCurrentIndex(currentIndex + 1);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [caption, currentIndex]);

  // Reset when new caption arrives
  useEffect(() => {
    setDisplayedText('');
    setCurrentIndex(0);
  }, [caption]);

  if (!caption) return null;

  return (
    <div style={{
      background: 'linear-gradient(135deg, #FFE5B4, #FFB6C1, #E6E6FA)',
      padding: '25px',
      borderRadius: '20px',
      marginBottom: '20px',
      border: '3px solid white',
      boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Floating emoji decorations */}
      <div style={{
        position: 'absolute',
        top: '10px',
        right: '15px',
        fontSize: '2em',
        animation: 'float 3s ease-in-out infinite'
      }}>💬</div>
      
      <div style={{
        position: 'absolute',
        bottom: '10px',
        left: '15px',
        fontSize: '1.5em',
        animation: 'float 3s ease-in-out infinite 1s'
      }}>✨</div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
      `}</style>

      <h2 style={{
        color: '#4A4A4A',
        fontSize: '2em',
        marginBottom: '15px',
        textAlign: 'center',
        fontFamily: 'Comic Sans MS, cursive',
        textShadow: '2px 2px 4px rgba(0,0,0,0.1)'
      }}>
        🎯 What I See! 🔍
      </h2>
      
      <div style={{
        background: 'rgba(255, 255, 255, 0.8)',
        padding: '20px',
        borderRadius: '15px',
        border: '2px solid #DDD',
        fontSize: '1.2em',
        lineHeight: '1.6',
        color: '#333',
        fontFamily: 'Arial, sans-serif',
        minHeight: '60px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center'
      }}>
        {displayedText}
        {currentIndex < caption.length && (
          <span style={{
            animation: 'blink 1s infinite',
            fontSize: '1.5em',
            marginLeft: '2px'
          }}>|</span>
        )}
      </div>
      
      {/* Fun fact box */}
      <div style={{
        marginTop: '15px',
        background: 'rgba(255, 255, 255, 0.6)',
        padding: '15px',
        borderRadius: '12px',
        border: '2px dashed #FFB6C1',
        textAlign: 'center'
      }}>
        <span style={{
          fontSize: '1.1em',
          color: '#666',
          fontStyle: 'italic',
          fontFamily: 'Comic Sans MS, cursive'
        }}>
          🌟 AI magic detected {caption.split(' ').length} words! 🌟
        </span>
      </div>
    </div>
  );
}

export default CaptionDisplay;
