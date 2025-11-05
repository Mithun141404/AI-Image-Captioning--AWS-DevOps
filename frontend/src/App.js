import React, { useState } from 'react';
import ImageUpload from './components/ImageUpload';
import CameraScanner from './components/CameraScanner';
import CaptionDisplay from './components/CaptionDisplay';
import AudioPlayer from './components/AudioPlayer';
import Quiz from './components/Quiz';
import Dashboard from './components/Dashboard';

function App() {
  const [caption, setCaption] = useState("");
  const [mode, setMode] = useState('camera'); // 'camera' or 'upload'
  const [hoveredExample, setHoveredExample] = useState(null);
  const [sparkles, setSparkles] = useState([]);

  // Generate random sparkles for background animation
  React.useEffect(() => {
    const generateSparkles = () => {
      const newSparkles = [];
      for (let i = 0; i < 15; i++) {
        newSparkles.push({
          id: i,
          left: Math.random() * 100,
          top: Math.random() * 100,
          delay: Math.random() * 3,
          duration: 2 + Math.random() * 2
        });
      }
      setSparkles(newSparkles);
    };
    generateSparkles();
    const interval = setInterval(generateSparkles, 5000);
    return () => clearInterval(interval);
  }, []);

  const examples = [
    { emoji: '🐕', text: 'Cute Pets', description: 'Friendly golden retriever sitting in the grass', color: '#FF6B9D' },
    { emoji: '🚗', text: 'Cool Cars', description: 'Red toy car with shiny wheels', color: '#4ECDC4' },
    { emoji: '📚', text: 'Fun Books', description: 'Colorful storybook about adventures', color: '#45B7D1' },
    { emoji: '🧸', text: 'Soft Toys', description: 'Soft brown teddy bear with a blue bow', color: '#96CEB4' },
    { emoji: '🌸', text: 'Pretty Flowers', description: 'Beautiful pink flowers blooming in spring', color: '#FFEAA7' },
    { emoji: '🍎', text: 'Yummy Food', description: 'Fresh red apple ready to eat', color: '#FD79A8' },
    { emoji: '🎨', text: 'Art Time', description: 'Colorful crayons for drawing pictures', color: '#FDCB6E' },
    { emoji: '⚽', text: 'Sports Fun', description: 'Black and white soccer ball', color: '#6C5CE7' }
  ];

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #f5576c 75%, #4facfe 100%)',
      backgroundSize: '400% 400%',
      animation: 'gradientShift 15s ease infinite',
      fontFamily: 'Comic Sans MS, cursive, Arial, sans-serif',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* CSS Animations */}
      <style>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes sparkle {
          0%, 100% { opacity: 0; transform: scale(0) rotate(0deg); }
          50% { opacity: 1; transform: scale(1) rotate(180deg); }
        }
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-20px); }
          60% { transform: translateY(-10px); }
        }
        @keyframes wiggle {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-5deg); }
          75% { transform: rotate(5deg); }
        }
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
        @keyframes rainbow {
          0% { filter: hue-rotate(0deg); }
          100% { filter: hue-rotate(360deg); }
        }
        .hover-bounce:hover {
          animation: bounce 0.6s ease;
        }
        .hover-wiggle:hover {
          animation: wiggle 0.5s ease;
        }
        .hover-pulse:hover {
          animation: pulse 0.8s ease;
        }
        .rainbow-text {
          background: linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4, #ffeaa7, #fd79a8);
          background-size: 400% 400%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: gradientShift 3s ease infinite;
        }
        .floating {
          animation: float 3s ease-in-out infinite;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        .glow {
          box-shadow: 0 0 20px rgba(255, 255, 255, 0.6), 0 0 40px rgba(255, 255, 255, 0.4);
        }
      `}</style>
      
      {/* Animated Background Sparkles */}
      {sparkles.map(sparkle => (
        <div
          key={sparkle.id}
          style={{
            position: 'absolute',
            left: `${sparkle.left}%`,
            top: `${sparkle.top}%`,
            fontSize: '20px',
            animation: `sparkle ${sparkle.duration}s ${sparkle.delay}s infinite`,
            pointerEvents: 'none',
            zIndex: 1
          }}
        >
          ✨
        </div>
      ))}
      
      {/* Main Content Container */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        position: 'relative',
        zIndex: 2
      }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 className="rainbow-text floating" style={{ 
            fontSize: '3.5em',
            marginBottom: '20px',
            fontWeight: 'bold',
            textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
            cursor: 'pointer'
          }}>
            🌟 AI Magic Scanner for Kids! 🎪
          </h1>
          <div style={{
            background: 'rgba(255, 255, 255, 0.9)',
            borderRadius: '25px',
            padding: '20px',
            margin: '0 auto',
            maxWidth: '600px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            border: '4px solid #fff'
          }}>
            <p style={{ 
              fontSize: '1.4em', 
              color: '#333',
              marginBottom: '15px',
              fontWeight: 'bold'
            }}>🎯 Point your camera at ANYTHING and watch the magic happen! ✨</p>
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '15px',
              flexWrap: 'wrap'
            }}>
              {['🎉', '🌈', '🦄', '🎈', '🍭', '🎪'].map((emoji, i) => (
                <span 
                  key={i}
                  className="hover-bounce"
                  style={{
                    fontSize: '2em',
                    cursor: 'pointer',
                    animation: `bounce 2s ${i * 0.2}s infinite`
                  }}
                >
                  {emoji}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Examples Section */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          padding: '30px',
          borderRadius: '25px',
          marginBottom: '40px',
          boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
          border: '3px solid rgba(255, 255, 255, 0.8)'
        }}>
          <h3 className="rainbow-text hover-wiggle" style={{ 
            textAlign: 'center', 
            marginBottom: '30px',
            fontSize: '2.2em',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}>🔍 What Amazing Things Can I Discover? 🎭</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px'
          }}>
            {examples.map((example, index) => (
              <div 
                key={index} 
                className="hover-pulse"
                onMouseEnter={() => setHoveredExample(index)}
                onMouseLeave={() => setHoveredExample(null)}
                style={{
                  background: `linear-gradient(135deg, ${example.color}, ${example.color}aa)`,
                  padding: '25px',
                  borderRadius: '20px',
                  textAlign: 'center',
                  border: '3px solid white',
                  cursor: 'pointer',
                  transform: hoveredExample === index ? 'scale(1.05) rotate(2deg)' : 'scale(1)',
                  transition: 'all 0.3s ease',
                  boxShadow: hoveredExample === index 
                    ? '0 20px 40px rgba(0,0,0,0.2), 0 0 30px rgba(255,255,255,0.5)' 
                    : '0 10px 20px rgba(0,0,0,0.1)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {hoveredExample === index && (
                  <div style={{
                    position: 'absolute',
                    top: '-50%',
                    left: '-50%',
                    width: '200%',
                    height: '200%',
                    background: 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%)',
                    animation: 'sparkle 1s ease-in-out'
                  }} />
                )}
                <div style={{ 
                  fontSize: '3.5em', 
                  marginBottom: '15px',
                  animation: hoveredExample === index ? 'wiggle 0.5s ease' : 'none'
                }}>
                  {example.emoji}
                </div>
                <div style={{ 
                  fontWeight: 'bold', 
                  color: 'white', 
                  marginBottom: '10px',
                  fontSize: '1.3em',
                  textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                }}>
                  {example.text}
                </div>
                <div style={{ 
                  fontSize: '0.95em', 
                  color: 'white', 
                  fontStyle: 'italic',
                  textShadow: '1px 1px 2px rgba(0,0,0,0.3)',
                  lineHeight: '1.4'
                }}>
                  "{example.description}"
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mode Selection */}
        <div style={{ 
          textAlign: 'center',
          marginBottom: '40px' 
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.9)',
            padding: '20px',
            borderRadius: '25px',
            display: 'inline-block',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            border: '3px solid rgba(255, 255, 255, 0.8)'
          }}>
            <h3 style={{
              color: '#333',
              marginBottom: '20px',
              fontSize: '1.5em',
              fontWeight: 'bold'
            }}>🎮 Choose Your Adventure! 🎮</h3>
            <button 
              className="hover-bounce"
              onClick={() => setMode('camera')} 
              style={{ 
                padding: '20px 40px', 
                marginRight: '20px', 
                fontSize: '18px',
                fontWeight: 'bold',
                background: mode === 'camera' 
                  ? 'linear-gradient(135deg, #4CAF50, #8BC34A, #CDDC39)' 
                  : 'linear-gradient(135deg, #f0f0f0, #e0e0e0)',
                color: mode === 'camera' ? 'white' : '#666',
                border: mode === 'camera' ? '3px solid #fff' : '3px solid #ccc',
                borderRadius: '25px',
                cursor: 'pointer',
                boxShadow: mode === 'camera' 
                  ? '0 8px 25px rgba(76, 175, 80, 0.4), 0 0 20px rgba(255,255,255,0.3)' 
                  : '0 4px 15px rgba(0,0,0,0.1)',
                transition: 'all 0.3s ease',
                transform: mode === 'camera' ? 'scale(1.05)' : 'scale(1)',
                textShadow: mode === 'camera' ? '1px 1px 2px rgba(0,0,0,0.3)' : 'none'
              }}
            >
              📹 Live Magic Scanner! ✨
            </button>
            <button 
              className="hover-bounce"
              onClick={() => setMode('upload')} 
              style={{ 
                padding: '20px 40px', 
                fontSize: '18px',
                fontWeight: 'bold',
                background: mode === 'upload' 
                  ? 'linear-gradient(135deg, #2196F3, #42A5F5, #64B5F6)' 
                  : 'linear-gradient(135deg, #f0f0f0, #e0e0e0)',
                color: mode === 'upload' ? 'white' : '#666',
                border: mode === 'upload' ? '3px solid #fff' : '3px solid #ccc',
                borderRadius: '25px',
                cursor: 'pointer',
                boxShadow: mode === 'upload' 
                  ? '0 8px 25px rgba(33, 150, 243, 0.4), 0 0 20px rgba(255,255,255,0.3)' 
                  : '0 4px 15px rgba(0,0,0,0.1)',
                transition: 'all 0.3s ease',
                transform: mode === 'upload' ? 'scale(1.05)' : 'scale(1)',
                textShadow: mode === 'upload' ? '1px 1px 2px rgba(0,0,0,0.3)' : 'none'
              }}
            >
              📁 Upload My Photo! 🖼️
            </button>
          </div>
        </div>

        {/* Scanner/Upload Section */}
        <div className="glow" style={{
          background: 'rgba(255, 255, 255, 0.95)',
          padding: '30px',
          borderRadius: '25px',
          marginBottom: '30px',
          boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
          border: '3px solid rgba(255, 255, 255, 0.8)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Animated border effect */}
          <div style={{
            position: 'absolute',
            top: '-2px',
            left: '-2px',
            right: '-2px',
            bottom: '-2px',
            background: 'linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4, #ffeaa7, #fd79a8)',
            borderRadius: '25px',
            zIndex: -1,
            animation: 'rainbow 3s linear infinite'
          }} />
          
          {mode === 'camera' ? (
            <CameraScanner onCaption={setCaption} />
          ) : (
            <ImageUpload onCaption={setCaption} />
          )}
        </div>
        
        {/* Results Section */}
        {caption && (
          <div className="floating" style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(240,248,255,0.95))',
            padding: '30px',
            borderRadius: '25px',
            marginBottom: '30px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
            border: '3px solid rgba(255, 255, 255, 0.9)',
            position: 'relative'
          }}>
            <div style={{
              textAlign: 'center',
              marginBottom: '20px'
            }}>
              <h2 className="rainbow-text" style={{
                fontSize: '2.5em',
                marginBottom: '10px',
                fontWeight: 'bold'
              }}>🎉 Discover What I Found! 🎉</h2>
            </div>
            <CaptionDisplay caption={caption} />
            <AudioPlayer caption={caption} />
            <Quiz caption={caption} />
          </div>
        )}
        
        <div style={{
          background: 'rgba(255, 255, 255, 0.9)',
          borderRadius: '25px',
          padding: '20px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          border: '3px solid rgba(255, 255, 255, 0.8)'
        }}>
          <Dashboard />
        </div>
      </div>
    </div>
  );
}

export default App;