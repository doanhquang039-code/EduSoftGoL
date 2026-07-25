import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../auth/AuthContext';
import { Calendar, Clock, MapPin } from 'lucide-react';

export default function MySchedule() {
  const [schedule, setSchedule] = useState<any[]>([]);
  const { token } = useAuth();

  useEffect(() => {
    axios.get('http://localhost:8080/api/student/schedule', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setSchedule(res.data.schedule))
    .catch(console.error);
  }, [token]);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Lịch học & Lịch thi</h1>
          <p className="page-subtitle">Theo dõi thời khóa biểu cá nhân</p>
        </div>
        <Calendar size={32} color="#8b5cf6" />
      </div>

      <div style={{ display: 'grid', gap: '1rem', marginTop: '2rem', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
        {schedule.map((item, idx) => (
          <div key={idx} style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#1e293b' }}>{item.title}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', marginBottom: '0.5rem' }}>
              <Clock size={16} /> {item.date}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b' }}>
              <MapPin size={16} /> Phòng: <strong>{item.room}</strong>
            </div>
          </div>
        ))}
        {schedule.length === 0 && (
          <p>Không có lịch trình sắp tới.</p>
        )}
      </div>
    </div>
  );
}
