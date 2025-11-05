import React, { useRef, useEffect, useState } from 'react';
import { uploadImage } from '../api';

const CameraScanner = ({ onCaption }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isAutoScanning, setIsAutoScanning] = useState(false);
  const [hasCamera, setHasCamera] = useState(false);
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const [lastCapture, setLastCapture] = useState(null);
  const [scanCount, setScanCount] = useState(0);
  const [autoScanInterval, setAutoScanInterval] = useState(null);
  const [cameraLoading, setCameraLoading] = useState(true);
  const [availableDevices, setAvailableDevices] = useState([]);
  const [debugInfo, setDebugInfo] = useState('');
  const [showDebug, setShowDebug] = useState(false);

  useEffect(() => {
    initializeCamera();
    return () => {
      cleanup();
    };
  }, []);

  const cleanup = () => {
    if (autoScanInterval) {
      clearInterval(autoScanInterval);
    }
    stopCamera();
  };

  const debugCamera = async () => {
    setShowDebug(true);
    setDebugInfo('🔍 Starting comprehensive camera debug...');
    
    try {
      // Check browser support
      const support = {
        mediaDevices: !!navigator.mediaDevices,
        getUserMedia: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
        enumerateDevices: !!(navigator.mediaDevices && navigator.mediaDevices.enumerateDevices)
      };
      
      console.log('Browser support:', support);
      setDebugInfo(`Browser support: ${Object.entries(support).map(([k,v]) => `${k}:${v}`).join(', ')}`);
      
      if (!support.getUserMedia) {
        setDebugInfo('❌ getUserMedia not supported');
        return;
      }
      
      // Check permissions
      try {
        const permission = await navigator.permissions.query({name: 'camera'});
        setDebugInfo(prev => prev + `\n🔐 Camera permission: ${permission.state}`);
      } catch (e) {
        setDebugInfo(prev => prev + `\n🔐 Permission check failed: ${e.message}`);
      }
      
      // List devices
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(d => d.kind === 'videoinput');
      const audioDevices = devices.filter(d => d.kind === 'audioinput');
      
      setAvailableDevices(videoDevices);
      setDebugInfo(prev => prev + `\n📱 Devices found: ${videoDevices.length} video, ${audioDevices.length} audio`);
      
      videoDevices.forEach((device, i) => {
        setDebugInfo(prev => prev + `\n📹 Video ${i+1}: ${device.label || 'Unknown Camera'} (${device.deviceId.slice(0,8)}...)`);
      });
      
      if (videoDevices.length === 0) {
        setDebugInfo(prev => prev + '\n❌ NO VIDEO DEVICES FOUND!');
        return;
      }
      
      // Try to access camera
      setDebugInfo(prev => prev + '\n🔄 Attempting camera access...');
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false
      });
      
      setDebugInfo(prev => prev + `\n✅ Stream obtained! Active: ${stream.active}, Tracks: ${stream.getTracks().length}`);
      
      stream.getTracks().forEach(track => {
        setDebugInfo(prev => prev + `\n📊 Track: ${track.kind}, enabled: ${track.enabled}, ready: ${track.readyState}`);
      });
      
      // Clean up test stream
      stream.getTracks().forEach(track => track.stop());
      setDebugInfo(prev => prev + '\n🧹 Test stream cleaned up');
      
    } catch (err) {
      setDebugInfo(prev => prev + `\n💥 Debug failed: ${err.name} - ${err.message}`);
    }
  };

  const initializeCamera = async () => {
    setCameraLoading(true);
    setError('');
    setDebugInfo('🔄 Starting camera detection...');
    console.log('🎥 STARTING CAMERA...');
    
    try {
      // Check browser support first
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera not supported in this browser');
      }
      
      setDebugInfo('✅ Browser supports camera');
      
      // Get available devices
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(device => device.kind === 'videoinput');
      setAvailableDevices(videoDevices);
      
      console.log('📱 Found video devices:', videoDevices);
      setDebugInfo(`📱 Found ${videoDevices.length} camera(s)`);
      
      if (videoDevices.length === 0) {
        throw new Error('No cameras detected on this device');
      }
      
      // Try multiple strategies to get camera
      let stream = null;
      const strategies = [
        { video: true, audio: false },
        { video: { facingMode: 'user' }, audio: false },
        { video: { width: 640, height: 480 }, audio: false },
        videoDevices[0]?.deviceId ? { video: { deviceId: videoDevices[0].deviceId }, audio: false } : null
      ].filter(Boolean);
      
      for (let i = 0; i < strategies.length; i++) {
        setDebugInfo(`🔄 Trying method ${i + 1}/${strategies.length}...`);
        console.log(`Trying strategy ${i + 1}:`, strategies[i]);
        
        try {
          stream = await navigator.mediaDevices.getUserMedia(strategies[i]);
          setDebugInfo(`✅ Camera connected using method ${i + 1}!`);
          console.log('✅ Stream obtained:', stream);
          break;
        } catch (strategyError) {
          console.log(`Strategy ${i + 1} failed:`, strategyError);
          if (i === strategies.length - 1) {
            throw strategyError;
          }
        }
      }
      
      if (!stream) {
        throw new Error('All camera access methods failed');
      }
      
      // Set up video element
      if (videoRef.current && stream) {
        setDebugInfo('🎬 Setting up video display...');
        
        // Stop any existing stream
        if (videoRef.current.srcObject) {
          const tracks = videoRef.current.srcObject.getTracks();
          tracks.forEach(track => track.stop());
        }
        
        // Assign stream to video element
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        videoRef.current.playsInline = true;
        videoRef.current.autoplay = true;
        
        // Event handlers
        const handleLoadedMetadata = () => {
          console.log('📊 Video metadata loaded');
          setDebugInfo('📊 Video metadata loaded');
        };
        
        const handleCanPlay = () => {
          console.log('▶️ Video can play');
          setDebugInfo('▶️ Video ready to play');
        };
        
        const handlePlaying = () => {
          console.log('🎬 Video is playing!');
          setDebugInfo('🎬 Camera is working! 🎉');
          setHasCamera(true);
          setCameraLoading(false);
          setError('');
        };
        
        const handleError = (e) => {
          console.error('Video error:', e);
          setDebugInfo('❌ Video element error');
        };
        
        videoRef.current.addEventListener('loadedmetadata', handleLoadedMetadata);
        videoRef.current.addEventListener('canplay', handleCanPlay);
        videoRef.current.addEventListener('playing', handlePlaying);
        videoRef.current.addEventListener('error', handleError);
        
        // Force play
        try {
          await videoRef.current.play();
          console.log('▶️ Video play successful');
        } catch (playError) {
          console.log('Play error (but stream may still work):', playError);
        }
        
        // Fallback success check
        setTimeout(() => {
          if (stream && stream.active && stream.getTracks().length > 0) {
            console.log('🎉 Fallback: Stream is active');
            setHasCamera(true);
            setCameraLoading(false);
            setError('');
            setDebugInfo('🎉 Camera working! (fallback detection)');
          }
        }, 3000);
      }
      
    } catch (err) {
      console.error('💥 Camera initialization failed:', err);
      setCameraLoading(false);
      setHasCamera(false);
      
      let errorMessage = '';
      let debugMessage = '';
      
      switch (err.name) {
        case 'NotAllowedError':
          errorMessage = '🚫 CAMERA PERMISSION DENIED\nPlease click "Allow" when browser asks for camera access!';
          debugMessage = '🚫 User denied camera permission';
          break;
        case 'NotFoundError':
          errorMessage = '📷 NO CAMERA FOUND\nPlease check:\n• Webcam is connected\n• Other apps aren\'t using it\n• Camera is enabled in device settings';
          debugMessage = '📷 No camera hardware detected';
          break;
        case 'NotReadableError':
          errorMessage = '🔒 CAMERA IS BUSY\nClose other apps that might be using your camera:\n• Zoom, Teams, Skype\n• Other browser tabs\n• Camera apps';
          debugMessage = '🔒 Camera hardware is busy';
          break;
        case 'OverconstrainedError':
          errorMessage = '⚙️ CAMERA SETTINGS ISSUE\nYour camera doesn\'t support the required settings';
          debugMessage = '⚙️ Camera constraints not supported';
          break;
        default:
          errorMessage = `💥 CAMERA ERROR\n${err.message}`;
          debugMessage = `💥 ${err.name}: ${err.message}`;
      }
      
      setError(errorMessage);
      setDebugInfo(debugMessage);
      setShowDebug(true); // Show debug panel when there's an error
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setHasCamera(false);
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current || scanning || !hasCamera) {
      console.log('Cannot capture - conditions not met');
      return;
    }

    setScanning(true);
    setError('');
    
    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      // Wait for video to be ready
      if (video.readyState !== 4) {
        setError('📹 Video not ready yet. Please wait a moment.');
        setScanning(false);
        return;
      }

      // Set canvas size to match video
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      // Draw current video frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Convert canvas to blob
      const quality = 0.8;
      canvas.toBlob(async (blob) => {
        try {
          if (blob && blob.size > 0) {
            // Create preview image
            const imageUrl = canvas.toDataURL('image/jpeg', quality);
            setLastCapture(imageUrl);
            setScanCount(prev => prev + 1);
            
            // Create file object from blob
            const timestamp = Date.now();
            const file = new File([blob], `camera-capture-${timestamp}.jpg`, { 
              type: 'image/jpeg' 
            });
            
            console.log('Uploading file:', file.name, 'Size:', file.size);
            
            // Send to backend for captioning
            const result = await uploadImage(file);
            console.log('Caption result:', result);
            
            if (result && result.caption) {
              onCaption(result.caption);
            } else {
              throw new Error('No caption received from server');
            }
          } else {
            throw new Error('Failed to capture image data');
          }
        } catch (error) {
          console.error('Error processing image:', error);
          setError('🤖 AI analysis failed: ' + error.message);
        } finally {
          setScanning(false);
        }
      }, 'image/jpeg', quality);

    } catch (error) {
      console.error('Error capturing image:', error);
      setError('📸 Capture failed: ' + error.message);
      setScanning(false);
    }
  };

  const toggleAutoScanning = () => {
    if (isAutoScanning) {
      setIsAutoScanning(false);
      if (autoScanInterval) {
        clearInterval(autoScanInterval);
        setAutoScanInterval(null);
      }
    } else {
      setIsAutoScanning(true);
      const interval = setInterval(() => {
        captureAndAnalyze();
      }, 3000);
      setAutoScanInterval(interval);
    }
  };

  return (
    <div style={{
      padding: '30px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center'
    }}>
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 20px rgba(255, 255, 255, 0.3); }
          50% { box-shadow: 0 0 30px rgba(255, 255, 255, 0.6); }
        }
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
          60% { transform: translateY(-5px); }
        }
        @keyframes rainbow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .rainbow-bg {
          background: linear-gradient(-45deg, #ee7752, #e73c7e, #23a6d5, #23d5ab);
          background-size: 400% 400%;
          animation: rainbow 4s ease infinite;
        }
      `}</style>

      <h2 style={{
        color: 'white',
        fontSize: '32px',
        marginBottom: '30px',
        textAlign: 'center',
        textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
        animation: 'bounce 2s infinite'
      }}>
        📹 Live Camera Scanner
      </h2>

      {/* Debug Panel */}
      {showDebug && (
        <div style={{
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '15px',
          borderRadius: '10px',
          marginBottom: '20px',
          maxWidth: '500px',
          fontFamily: 'monospace',
          fontSize: '12px',
          whiteSpace: 'pre-line'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <strong>🔍 Debug Info</strong>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(debugInfo || '');
                    // Provide immediate feedback by appending a short message
                    setDebugInfo(prev => (prev || '') + '\n📋 Debug copied to clipboard');
                  } catch (e) {
                    setDebugInfo(prev => (prev || '') + `\n❌ Copy failed: ${e?.message || e}`);
                  }
                }}
                style={{
                  background: '#2196F3',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  padding: '5px 10px',
                  cursor: 'pointer'
                }}
              >
                📋 Copy Debug
              </button>
              <button
                onClick={() => setShowDebug(false)}
                style={{
                  background: 'red',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  padding: '5px 10px',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>
          </div>
          <div>{debugInfo}</div>
          <button
            onClick={debugCamera}
            style={{
              marginTop: '10px',
              background: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              padding: '8px 12px',
              cursor: 'pointer'
            }}
          >
            🔍 Run Full Debug
          </button>
        </div>
      )}

      {/* Camera container */}
      <div style={{
        position: 'relative',
        marginBottom: '30px'
      }}>
        <div style={{
          width: '400px',
          height: '400px',
          border: '5px solid white',
          borderRadius: '20px',
          overflow: 'hidden',
          position: 'relative',
          background: 'rgba(0,0,0,0.9)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
            {/* Always render the video element so refs and event listeners can be attached immediately.
                Visual overlays (loading / error / placeholders) are shown on top of the video until it's ready. */}
            <video
              ref={videoRef}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                // keep video behind overlays until it's playing
                position: 'absolute',
                top: 0,
                left: 0,
                zIndex: 0,
                display: cameraLoading || error || !hasCamera ? 'none' : 'block'
              }}
              muted
              playsInline
              autoPlay
            />

            {/* Overlay content shown on top of the video */}
            {cameraLoading && (
              <div style={{
                textAlign: 'center',
                color: 'white',
                animation: 'pulse 1.5s infinite',
                zIndex: 1,
                position: 'relative'
              }}>
                <div style={{ fontSize: '40px', marginBottom: '15px' }}>📹</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold' }}>Initializing Camera...</div>
                <div style={{ fontSize: '14px', marginTop: '10px', opacity: 0.8 }}>
                  {debugInfo || 'Please wait...'}
                </div>
              </div>
            )}

            {error && !cameraLoading && (
              <div style={{
                textAlign: 'center',
                color: '#ff6b6b',
                padding: '20px',
                zIndex: 1,
                position: 'relative'
              }}>
                <div style={{ fontSize: '40px', marginBottom: '15px' }}>❌</div>
                <div style={{ fontSize: '16px', fontWeight: 'bold', whiteSpace: 'pre-line' }}>
                  {error}
                </div>
                <button
                  onClick={initializeCamera}
                  style={{
                    marginTop: '15px',
                    background: 'linear-gradient(45deg, #4CAF50, #8BC34A)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '25px',
                    padding: '12px 20px',
                    cursor: 'pointer',
                    fontSize: '16px',
                    fontWeight: 'bold'
                  }}
                >
                  🔄 Try Again
                </button>
                <button
                  onClick={() => setShowDebug(!showDebug)}
                  style={{
                    marginTop: '10px',
                    marginLeft: '10px',
                    background: 'linear-gradient(45deg, #FF6B6B, #FF8E8E)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '25px',
                    padding: '12px 20px',
                    cursor: 'pointer',
                    fontSize: '16px',
                    fontWeight: 'bold'
                  }}
                >
                  🔍 Debug
                </button>
              </div>
            )}

            {!cameraLoading && !error && !hasCamera && (
              <div style={{
                textAlign: 'center',
                color: 'white',
                zIndex: 1,
                position: 'relative'
              }}>
                <div style={{ fontSize: '40px', marginBottom: '15px' }}>📷</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold' }}>Camera Not Ready</div>
              </div>
            )}

          {/* Status indicators */}
          {isAutoScanning && hasCamera && (
            <div style={{
              position: 'absolute',
              top: '15px',
              left: '15px',
              background: 'linear-gradient(45deg, #FF6B6B, #FF8E8E)',
              color: 'white',
              padding: '10px 15px',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: 'bold',
              animation: 'glow 2s infinite'
            }}>
              🔄 Auto-Scan ON
            </div>
          )}
          
          {scanCount > 0 && (
            <div style={{
              position: 'absolute',
              top: '15px',
              right: '15px',
              background: 'linear-gradient(45deg, #4CAF50, #8BC34A)',
              color: 'white',
              padding: '10px 15px',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: 'bold'
            }}>
              ✨ Scans: {scanCount}
            </div>
          )}
        </div>
      </div>

      {/* Control buttons */}
      <div style={{ marginBottom: '30px' }}>
        <button
          onClick={captureAndAnalyze}
          disabled={scanning || !hasCamera}
          style={{
            padding: '20px 40px',
            fontSize: '20px',
            background: (scanning || !hasCamera) ? '#ccc' : 'linear-gradient(45deg, #4CAF50, #8BC34A)',
            color: 'white',
            border: 'none',
            borderRadius: '50px',
            cursor: (scanning || !hasCamera) ? 'not-allowed' : 'pointer',
            marginRight: '20px',
            boxShadow: '0 6px 20px rgba(76, 175, 80, 0.4)',
            transition: 'all 0.3s ease',
            transform: scanning ? 'scale(0.95)' : 'scale(1)',
            animation: scanning ? 'pulse 1s infinite' : 'none'
          }}
        >
          {scanning ? '🤖 Analyzing...' : '📸 Scan Now!'}
        </button>

        <button
          onClick={toggleAutoScanning}
          disabled={!hasCamera}
          style={{
            padding: '20px 40px',
            fontSize: '20px',
            background: !hasCamera ? '#ccc' : isAutoScanning 
              ? 'linear-gradient(45deg, #FF6B6B, #FF8E8E)' 
              : 'linear-gradient(45deg, #36D7B7, #5DADE2)',
            color: 'white',
            border: 'none',
            borderRadius: '50px',
            cursor: !hasCamera ? 'not-allowed' : 'pointer',
            boxShadow: isAutoScanning 
              ? '0 6px 20px rgba(255, 107, 107, 0.4)' 
              : '0 6px 20px rgba(54, 215, 183, 0.4)',
            transition: 'all 0.3s ease',
            animation: isAutoScanning ? 'glow 2s infinite' : 'none'
          }}
        >
          {isAutoScanning ? '⏹️ Stop Auto-Scan' : '🔄 Start Auto-Scan'}
        </button>
      </div>

      {/* Debug button */}
      <button
        onClick={() => setShowDebug(!showDebug)}
        style={{
          padding: '10px 20px',
          fontSize: '14px',
          background: 'rgba(255,255,255,0.2)',
          color: 'white',
          border: '1px solid rgba(255,255,255,0.3)',
          borderRadius: '25px',
          cursor: 'pointer',
          marginBottom: '20px'
        }}
      >
        🔍 {showDebug ? 'Hide' : 'Show'} Debug Info
      </button>

      {/* Last capture preview */}
      {lastCapture && (
        <div style={{
          marginTop: '20px',
          textAlign: 'center'
        }}>
          <h3 style={{ color: 'white', marginBottom: '15px' }}>📸 Last Capture</h3>
          <img 
            src={lastCapture} 
            alt="Last capture" 
            style={{
              maxWidth: '200px',
              maxHeight: '150px',
              borderRadius: '10px',
              border: '3px solid white',
              boxShadow: '0 5px 15px rgba(0,0,0,0.3)'
            }}
          />
        </div>
      )}

      {/* Hidden canvas for capturing images */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
};

export default CameraScanner;