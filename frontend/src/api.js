// src/api.js

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export async function uploadImage(file) {
  const formData = new FormData();
  formData.append('image', file);
  const res = await fetch(`${API_BASE}/caption/`, {
    method: 'POST',
    body: formData
  });
  if (!res.ok) throw new Error('Failed to get caption');
  return res.json();
}

export async function getQuiz(caption) {
  const res = await fetch(`${API_BASE}/quiz/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ caption })
  });
  if (!res.ok) throw new Error('Failed to get quiz');
  return res.json();
}

export async function getAudio(caption) {
  const res = await fetch(`${API_BASE}/audio/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ caption })
  });
  if (!res.ok) throw new Error('Failed to get audio');
  return res.json();
}

export async function getDashboard() {
  const res = await fetch(`${API_BASE}/dashboard/`);
  if (!res.ok) throw new Error('Failed to get dashboard');
  return res.json();
}
