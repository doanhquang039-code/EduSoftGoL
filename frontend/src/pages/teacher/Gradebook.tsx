import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../auth/AuthContext';
import { Save, ArrowLeft, Users } from 'lucide-react';

export default function Gradebook() {
  const { classId } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [scores, setScores] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    axios.get(`http://localhost:8080/api/teacher/classes/${classId}/students`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => {
      setEnrollments(res.data.enrollments || []);
    })
    .catch(err => {
      setMessage('Lỗi tải danh sách học sinh: ' + (err.response?.data?.error || err.message));
    });
  }, [classId, token]);

  const handleScoreChange = (studentId: number, val: string) => {
    setScores(prev => ({ ...prev, [studentId]: val }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    
    const payload = Object.keys(scores).map(studentIdStr => {
      const studentId = parseInt(studentIdStr, 10);
      return {
        student_id: studentId,
        subject: 'Môn Chủ Nhiệm', // Simplification for demo
        exam_type: 'Giữa Kỳ',
        exam_year: new Date().getFullYear(),
        score: parseFloat(scores[studentId])
      };
    }).filter(s => !isNaN(s.score));

    if (payload.length === 0) {
      setSaving(false);
      setMessage('Không có điểm hợp lệ nào để lưu.');
      return;
    }

    try {
      await axios.post('http://localhost:8080/api/teacher/scores', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('✅ Đã lưu điểm thành công!');
    } catch (err: any) {
      setMessage('❌ Lỗi lưu điểm: ' + (err.response?.data?.error || err.message));
    }
    setSaving(false);
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn-secondary" onClick={() => navigate('/my-classes')} style={{ padding: '0.5rem' }}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="page-title">Sổ Điểm (Gradebook)</h1>
            <p className="page-subtitle">Lớp ID: {classId}</p>
          </div>
        </div>
        <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Save size={18} /> {saving ? 'Đang lưu...' : 'Lưu Điểm'}
        </button>
      </div>

      {message && <div style={{ margin: '1rem 0', padding: '1rem', background: '#f0fdf4', color: '#166534', borderRadius: '8px' }}>{message}</div>}

      <div className="table-container" style={{ marginTop: '2rem' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã HS</th>
              <th>Họ và Tên</th>
              <th style={{ width: '150px' }}>Điểm Giữa Kỳ</th>
            </tr>
          </thead>
          <tbody>
            {enrollments.map((enr) => {
              const sp = enr.student_profile || {};
              const user = sp.user || {};
              return (
                <tr key={enr.id}>
                  <td>{sp.student_code}</td>
                  <td><strong>{user.full_name}</strong><br/><small style={{ color: '#64748b' }}>{user.email}</small></td>
                  <td>
                    <input 
                      type="number" 
                      min="0" max="10" step="0.1"
                      className="form-input"
                      style={{ padding: '0.25rem 0.5rem', width: '100px' }}
                      value={scores[sp.id] || ''}
                      onChange={(e) => handleScoreChange(sp.id, e.target.value)}
                      placeholder="VD: 8.5"
                    />
                  </td>
                </tr>
              );
            })}
            {enrollments.length === 0 && (
              <tr><td colSpan={3} style={{ textAlign: 'center' }}>Lớp chưa có học sinh nào.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
