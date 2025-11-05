import React, { useState } from 'react';
import { login, register, setToken, clearToken, getToken } from '../api';

function AuthForm({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let data;
      if (mode === 'login') {
        data = await login(username, password);
      } else {
        data = await register(username, password);
      }
      setToken(data.access_token);
      onAuth();
    } catch (err) {
      setError('Authentication failed.');
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 320, margin: '2rem auto', padding: 16, background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px #eee' }}>
      <h2>{mode === 'login' ? 'Login' : 'Register'}</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          required
          style={{ width: '100%', marginBottom: 8 }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          style={{ width: '100%', marginBottom: 8 }}
        />
        <button type="submit" disabled={loading} style={{ width: '100%' }}>
          {loading ? 'Please wait...' : (mode === 'login' ? 'Login' : 'Register')}
        </button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <p style={{ marginTop: 8 }}>
        {mode === 'login' ? (
          <>No account? <button onClick={() => setMode('register')} style={{ color: '#2a7be4', background: 'none', border: 'none', cursor: 'pointer' }}>Register</button></>
        ) : (
          <>Already have an account? <button onClick={() => setMode('login')} style={{ color: '#2a7be4', background: 'none', border: 'none', cursor: 'pointer' }}>Login</button></>
        )}
      </p>
    </div>
  );
}

export default AuthForm;
