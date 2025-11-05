import React, { useRef, useState } from 'react';
import { uploadImage } from '../api';

function ImageUpload({ onCaption }) {
  const fileInput = useRef();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedName, setSelectedName] = useState('');

  const handleUpload = async () => {
    setError("");
    const file = fileInput.current.files[0];
    if (!file) {
      setError('Please choose an image first.');
      return;
    }
    setLoading(true);
    try {
      const data = await uploadImage(file);
      onCaption(data.caption);
    } catch (err) {
      setError('Failed to get caption. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div style={{ textAlign: 'center', marginTop: '20px' }}>
      <h2 style={{ color: '#333', marginBottom: '16px' }}>Upload or Capture Image</h2>

      {/* Hidden native file input for accessibility */}
      <input
        type="file"
        accept="image/*"
        ref={fileInput}
        disabled={loading}
        style={{
          position: 'absolute',
          left: '-9999px',
          width: '1px',
          height: '1px',
          overflow: 'hidden'
        }}
        id="image-upload-input"
        onChange={(e) => {
          const f = e.target.files && e.target.files[0];
          setSelectedName(f ? f.name : '');
        }}
      />

      {/* Choose Image button */}
      <div style={{ marginBottom: '12px' }}>
        <label htmlFor="image-upload-input" style={{
          display: 'inline-block',
          padding: '12px 24px',
          borderRadius: '30px',
          background: 'linear-gradient(45deg, #36D7B7, #5DADE2)',
          color: 'white',
          fontSize: '16px',
          fontWeight: '700',
          cursor: loading ? 'not-allowed' : 'pointer',
          boxShadow: '0 6px 20px rgba(54,215,183,0.3)'
        }}>
          📁 Choose Image
        </label>
      </div>

      {/* Selected filename display */}
      <div style={{ marginBottom: '16px', minHeight: '24px' }}>
        <span style={{ color: selectedName ? '#222' : '#999', fontWeight: selectedName ? 600 : 400, fontSize: '14px' }}>
          {selectedName || 'No file chosen'}
        </span>
      </div>

      {/* Upload button */}
      <button
        onClick={handleUpload}
        disabled={loading}
        style={{
          padding: '12px 28px',
          borderRadius: '30px',
          background: loading ? '#ccc' : 'linear-gradient(45deg, #4CAF50, #8BC34A)',
          color: 'white',
          fontSize: '16px',
          fontWeight: '700',
          border: 'none',
          cursor: loading ? 'not-allowed' : 'pointer',
          boxShadow: '0 6px 20px rgba(76, 175, 80, 0.3)'
        }}
      >
        {loading ? 'Uploading...' : 'Upload'}
      </button>

      {error && <p style={{ color: '#ff4d4f', marginTop: '12px', fontWeight: '600' }}>{error}</p>}
    </div>
  );
}

export default ImageUpload;
