import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../auth/AuthContext';
import { BellRing, Send, CheckCircle } from 'lucide-react';

export default function NotificationsManager() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const { token, role } = useAuth();
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetRole, setTargetRole] = useState('Student');
  const [message, setMessage] = useState('');

  const fetchNotifs = () => {
    axios.get('http://localhost:8080/api/notifications', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setNotifications(res.data.notifications || []))
    .catch(console.error);
  };

  useEffect(() => {
    fetchNotifs();
  }, [token]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8080/api/notifications/broadcast', {
        title, content, target_role: targetRole
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('✅ Gửi thông báo thành công!');
      setTitle(''); setContent('');
      fetchNotifs();
    } catch (err: any) {
      setMessage('❌ Lỗi: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div className="page-container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
      
      {/* Cột trái: Hộp thư đến */}
      <div>
        <div className="page-header" style={{ marginBottom: '2rem' }}>
          <div>
            <h1 className="page-title">Hộp thư Thông báo</h1>
            <p className="page-subtitle">Các thông báo được gửi đến bạn</p>
          </div>
          <BellRing size={32} color="#3b82f6" />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {notifications.map(n => (
            <div key={n.id} style={{ background: 'white', padding: '1.25rem', borderRadius: '12px', boxShadow: '0 2px 4px rgb(0 0 0 / 0.05)', borderLeft: '4px solid #3b82f6' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <h3 style={{ margin: 0, color: '#1e293b' }}>{n.title}</h3>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                  {new Date(n.created_at).toLocaleDateString()}
                </span>
              </div>
              <p style={{ margin: 0, color: '#475569', lineHeight: '1.5' }}>{n.content}</p>
            </div>
          ))}
          {notifications.length === 0 && <p>Chưa có thông báo nào.</p>}
        </div>
      </div>

      {/* Cột phải: Form gửi thông báo (Admin/Teacher) */}
      {(role === 'SuperAdmin' || role === 'SchoolAdmin' || role === 'Teacher' || role === 'HomeroomTeacher') && (
        <div style={{ background: '#f8fafc', padding: '2rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
          <h2 style={{ margin: '0 0 1.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Send size={24} color="#8b5cf6" /> Soạn thông báo mới
          </h2>
          
          {message && <div style={{ padding: '1rem', background: '#ecfdf5', color: '#065f46', borderRadius: '8px', marginBottom: '1.5rem' }}>{message}</div>}

          <form onSubmit={handleSend} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Đối tượng nhận:</label>
              <select className="form-input" value={targetRole} onChange={e => setTargetRole(e.target.value)}>
                <option value="Student">Tất cả Học sinh</option>
                <option value="Teacher">Tất cả Giáo viên</option>
                <option value="Parent">Tất cả Phụ huynh</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Tiêu đề:</label>
              <input type="text" className="form-input" value={title} onChange={e => setTitle(e.target.value)} required placeholder="VD: Lịch nghỉ lễ Tết Nguyên Đán..." />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Nội dung chi tiết:</label>
              <textarea className="form-input" style={{ minHeight: '150px' }} value={content} onChange={e => setContent(e.target.value)} required placeholder="Nhập nội dung thông báo..." />
            </div>
            <button type="submit" className="btn-primary" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
              <Send size={18} /> Gửi (Broadcast)
            </button>
          </form>
        </div>
      )}

    </div>
  );
}
