import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../auth/AuthContext';
import { CreditCard, CheckCircle, Clock } from 'lucide-react';

export default function MyTuitions() {
  const [tuitions, setTuitions] = useState<any[]>([]);
  const { token } = useAuth();
  const [message, setMessage] = useState('');

  const fetchTuitions = () => {
    axios.get('http://localhost:8080/api/student/tuitions', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setTuitions(res.data.tuitions))
    .catch(console.error);
  };

  useEffect(() => {
    fetchTuitions();
  }, [token]);

  const handlePay = async (id: number) => {
    if (!window.confirm('Xác nhận thanh toán (Mock)?')) return;
    try {
      await axios.post(`http://localhost:8080/api/student/tuitions/${id}/pay`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Thanh toán thành công!');
      fetchTuitions();
    } catch (err: any) {
      setMessage('Lỗi thanh toán: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Học phí & Lệ phí</h1>
          <p className="page-subtitle">Theo dõi và thanh toán các khoản phí</p>
        </div>
        <CreditCard size={32} color="#f59e0b" />
      </div>

      {message && (
        <div style={{ padding: '1rem', background: '#ecfdf5', color: '#065f46', borderRadius: '8px', marginBottom: '1rem' }}>
          {message}
        </div>
      )}

      <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))' }}>
        {tuitions.map(t => (
          <div key={t.id} style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', border: t.status === 'Paid' ? '2px solid #10b981' : '2px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>{t.title}</h3>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3b82f6', marginBottom: '1rem' }}>
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(t.amount)}
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b' }}>
                <Clock size={16} /> Hạn chót: {new Date(t.due_date).toLocaleDateString()}
              </div>
              
              {t.status === 'Paid' ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#10b981', fontWeight: 'bold' }}>
                  <CheckCircle size={18} /> Đã thanh toán
                </span>
              ) : (
                <button className="btn-primary" onClick={() => handlePay(t.id)}>
                  Thanh toán
                </button>
              )}
            </div>
          </div>
        ))}
        {tuitions.length === 0 && <p>Bạn không có khoản phí nào cần đóng.</p>}
      </div>
    </div>
  );
}
