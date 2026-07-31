import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../auth/AuthContext';
import { Users, GraduationCap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function MyClasses() {
  const [classes, setClasses] = useState<any[]>([]);
  const { token } = useAuth();
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('http://localhost:8080/api/teacher/classes', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setClasses(res.data.classes))
    .catch(err => setError(err.response?.data?.error || 'Failed to load classes'));
  }, [token]);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Lớp giảng dạy / chủ nhiệm</h1>
          <p className="page-subtitle">Danh sách các lớp học được phân công</p>
        </div>
        <GraduationCap size={32} color="#10b981" />
      </div>

      {error ? (
        <div style={{ color: 'red', marginTop: '1rem' }}>{error}</div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem', marginTop: '2rem', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {classes.map((cls, idx) => (
            <div key={idx} style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, color: '#1e293b' }}>{cls.name}</h3>
                <span className="status-badge status-active">Chủ nhiệm</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b' }}>
                <Users size={16} /> Sĩ số tối đa: <strong>{cls.max_students}</strong>
              </div>
              <button 
                className="btn-primary" 
                style={{ marginTop: '1rem' }}
                onClick={() => navigate(`/teacher/gradebook/${cls.id}`)}
              >
                Nhập Điểm (Gradebook)
              </button>
            </div>
          ))}
          {classes.length === 0 && (
            <p>Hiện chưa có lớp nào được phân công.</p>
          )}
        </div>
      )}
    </div>
  );
}
