import React, { useState, useRef, useEffect } from 'react';
import { getAudio } from '../api';

function AudioPlayer({ caption }) {
  const [audioUrl, setAudioUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef(null);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  // Auto-play when caption changes
  useEffect(() => {
    if (caption && autoPlay) {
      handlePlay();
    }
  }, [caption]);

  // Audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      if (audio.duration) {
        setCurrentTime(audio.currentTime);
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    const handleLoadedData = () => {
      setDuration(audio.duration);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setProgress(0);
      setCurrentTime(0);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadeddata', handleLoadedData);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('loadeddata', handleLoadedData);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
    };
  }, [audioUrl]);

  const handlePlay = async () => {
    if (!caption) {
      setError('🗣️ No caption to read aloud!');
      return;
    }

    setError("");
    setLoading(true);
    
    try {
      // Try text-to-speech first (if available)
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(caption);
        utterance.rate = 0.8; // Slower for kids
        utterance.pitch = 1.1; // Slightly higher pitch for fun
        utterance.volume = 1;
        
        utterance.onstart = () => {
          setIsPlaying(true);
          setLoading(false);
        };
        
        utterance.onend = () => {
          setIsPlaying(false);
        };
        
        utterance.onerror = async (event) => {
          console.error('Speech synthesis error:', event);
          // Fallback to backend audio
          await getBackendAudio();
        };
        
        window.speechSynthesis.speak(utterance);
        return;
      }
      
      // Fallback to backend audio
      await getBackendAudio();
      
    } catch (error) {
      console.error('Audio error:', error);
      setError('🔊 Audio not available. But you can still read the caption!');
      setLoading(false);
    }
  };

  const getBackendAudio = async () => {
    try {
      const data = await getAudio(caption);
      if (data && data.audio_url) {
        setAudioUrl(data.audio_url);
        setLoading(false);
      } else {
        throw new Error('No audio URL received');
      }
    } catch (error) {
      console.error('Backend audio error:', error);
      setError('🎵 Using built-in voice instead!');
      setLoading(false);
    }
  };

  const togglePlayPause = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
  };

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setProgress(0);
    setCurrentTime(0);
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!caption) {
    return (
      <div style={{
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        padding: '20px',
        borderRadius: '20px',
        textAlign: 'center',
        border: '3px dashed #bbb',
        opacity: 0.7
      }}>
        <div style={{ fontSize: '3em', marginBottom: '10px' }}>🔇</div>
        <p style={{ color: '#666', fontSize: '16px', margin: 0 }}>Upload or scan an image to hear its description!</p>
      </div>
    );
  }

  return (
    <div style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '25px',
      borderRadius: '20px',
      textAlign: 'center',
      color: 'white',
      boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '20px'
      }}>
        <div style={{ fontSize: '2.5em', marginRight: '15px' }}>🎵</div>
        <h3 style={{ 
          margin: 0, 
          fontSize: '24px',
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)' 
        }}>Audio Player</h3>
      </div>

      {/* Auto-play toggle */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          fontSize: '16px'
        }}>
          <input
            type="checkbox"
            checked={autoPlay}
            onChange={(e) => setAutoPlay(e.target.checked)}
            style={{ marginRight: '10px', transform: 'scale(1.2)' }}
          />
          🔄 Auto-play new captions
        </label>
      </div>

      {/* Main play button */}
      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={handlePlay}
          disabled={loading}
          style={{
            padding: '20px 40px',
            fontSize: '20px',
            background: loading 
              ? 'linear-gradient(45deg, #ccc, #ddd)' 
              : 'linear-gradient(45deg, #4CAF50, #8BC34A)',
            color: loading ? '#666' : 'white',
            border: 'none',
            borderRadius: '50px',
            cursor: loading ? 'not-allowed' : 'pointer',
            boxShadow: '0 6px 20px rgba(0,0,0,0.2)',
            transition: 'all 0.3s ease',
            transform: loading ? 'scale(0.95)' : 'scale(1)',
            animation: loading ? 'pulse 1.5s infinite' : 'none',
            marginRight: '15px'
          }}
          onMouseOver={(e) => {
            if (!loading) {
              e.target.style.transform = 'scale(1.05)';
              e.target.style.boxShadow = '0 8px 25px rgba(0,0,0,0.3)';
            }
          }}
          onMouseOut={(e) => {
            if (!loading) {
              e.target.style.transform = 'scale(1)';
              e.target.style.boxShadow = '0 6px 20px rgba(0,0,0,0.2)';
            }
          }}
        >
          {loading ? '🔄 Loading...' : '🔊 Play Audio'}
        </button>

        {(isPlaying || audioUrl) && (
          <>
            <button
              onClick={togglePlayPause}
              style={{
                padding: '20px',
                fontSize: '20px',
                background: 'linear-gradient(45deg, #2196F3, #64B5F6)',
                color: 'white',
                border: 'none',
                borderRadius: '50px',
                cursor: 'pointer',
                boxShadow: '0 6px 20px rgba(0,0,0,0.2)',
                marginRight: '15px'
              }}
            >
              {isPlaying ? '⏸️' : '▶️'}
            </button>

            <button
              onClick={handleStop}
              style={{
                padding: '20px',
                fontSize: '20px',
                background: 'linear-gradient(45deg, #ff5722, #ff9800)',
                color: 'white',
                border: 'none',
                borderRadius: '50px',
                cursor: 'pointer',
                boxShadow: '0 6px 20px rgba(0,0,0,0.2)'
              }}
            >
              ⏹️
            </button>
          </>
        )}
      </div>

      {/* Progress bar */}
      {(isPlaying || progress > 0) && (
        <div style={{
          background: 'rgba(255,255,255,0.2)',
          borderRadius: '10px',
          height: '10px',
          width: '100%',
          marginBottom: '15px',
          overflow: 'hidden'
        }}>
          <div style={{
            background: 'linear-gradient(45deg, #4CAF50, #8BC34A)',
            height: '100%',
            width: `${progress}%`,
            borderRadius: '10px',
            transition: 'width 0.3s ease',
            animation: isPlaying ? 'glow 2s infinite' : 'none'
          }}></div>
        </div>
      )}

      {/* Time display */}
      {duration > 0 && (
        <div style={{ 
          fontSize: '14px', 
          opacity: 0.9,
          marginBottom: '15px' 
        }}>
          {formatTime(currentTime)} / {formatTime(duration)}
        </div>
      )}

      {/* Caption display */}
      <div style={{
        background: 'rgba(255,255,255,0.1)',
        padding: '15px',
        borderRadius: '15px',
        marginBottom: '15px',
        backdropFilter: 'blur(10px)'
      }}>
        <div style={{ fontSize: '16px', marginBottom: '5px', opacity: 0.8 }}>📝 Caption:</div>
        <div style={{ 
          fontSize: '18px', 
          fontWeight: 'bold',
          lineHeight: '1.4'
        }}>
          "{caption}"
        </div>
      </div>

      {/* Fun audio visualization */}
      {isPlaying && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'end',
          height: '50px',
          marginBottom: '15px'
        }}>
          {[...Array(7)].map((_, i) => (
            <div
              key={i}
              style={{
                width: '6px',
                background: 'linear-gradient(to top, #4CAF50, #8BC34A)',
                marginRight: '3px',
                borderRadius: '3px',
                animation: `audioBar 1.5s infinite ease-in-out`,
                animationDelay: `${i * 0.1}s`,
                height: '20px'
              }}
            ></div>
          ))}
        </div>
      )}

      {error && (
        <div style={{
          background: 'rgba(255, 255, 255, 0.15)',
          color: '#ffeb3b',
          padding: '15px',
          borderRadius: '15px',
          fontSize: '16px',
          animation: 'fadeIn 0.5s ease-in'
        }}>
          {error}
        </div>
      )}

      {/* Hidden audio element for backend audio */}
      {audioUrl && (
        <audio 
          ref={audioRef}
          src={audioUrl}
          style={{ display: 'none' }}
          onLoadedData={() => setLoading(false)}
        />
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 5px rgba(76, 175, 80, 0.5); }
          50% { box-shadow: 0 0 20px rgba(76, 175, 80, 0.8); }
        }
        @keyframes audioBar {
          0%, 40%, 100% { height: 20px; }
          20% { height: 45px; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default AudioPlayer;
