import React, { useEffect, useState } from 'react';
import { getDashboard } from '../api';

function Dashboard({ userId = 'demo-user' }) {
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    getDashboard(userId)
      .then(data => setProgress(data.progress || []))
      .catch(() => {
        setProgress([]);
        setError('Failed to load dashboard. Please try again.');
      })
      .finally(() => setLoading(false));
  }, [userId]);

  return (
    <div>
      <h2>Parental Dashboard</h2>
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {!loading && !error && progress.length === 0 && <p>No data yet.</p>}
      {!loading && !error && progress.length > 0 && (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>Image</th>
              <th>Caption</th>
              <th>Quiz Score</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {progress.map(item => (
              <tr key={item.image_id}>
                <td>{item.image_url ? <img src={item.image_url} alt="" style={{ width: 60 }} /> : 'N/A'}</td>
                <td>{item.caption}</td>
                <td>{item.quiz_score !== undefined && item.quiz_score !== null ? item.quiz_score : '-'}</td>
                <td>{item.timestamp ? new Date(item.timestamp).toLocaleString() : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Dashboard;
