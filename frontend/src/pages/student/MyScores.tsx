import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../auth/AuthContext';
import { Award } from 'lucide-react';

interface Score {
  id: number;
  exam_type: string;
  exam_year: number;
  subject: string;
  score: number;
}

export default function MyScores() {
  const [scores, setScores] = useState<Score[]>([]);
  const { token } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get('http://localhost:8080/api/student/scores', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setScores(res.data.scores))
    .catch(err => {
      setError(err.response?.data?.error || 'Failed to load scores');
    });
  }, [token]);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Kết quả học tập</h1>
          <p className="page-subtitle">Xem điểm thi, điểm đánh giá cá nhân</p>
        </div>
        <Award size={32} color="#3b82f6" />
      </div>

      {error ? (
        <div style={{ color: 'red', marginTop: '1rem' }}>{error}</div>
      ) : (
        <div className="table-container" style={{ marginTop: '2rem' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Môn học</th>
                <th>Kỳ thi</th>
                <th>Năm</th>
                <th>Điểm số</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {scores.map(s => (
                <tr key={s.id}>
                  <td><strong>{s.subject}</strong></td>
                  <td>{s.exam_type}</td>
                  <td>{s.exam_year}</td>
                  <td>
                    <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: s.score >= 5 ? '#10b981' : '#ef4444' }}>
                      {s.score}
                    </span>
                  </td>
                  <td>
                    {s.score >= 5 ? <span className="status-badge status-active">Đạt</span> : <span className="status-badge status-inactive">Chưa đạt</span>}
                  </td>
                </tr>
              ))}
              {scores.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center' }}>Chưa có điểm nào được ghi nhận.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
