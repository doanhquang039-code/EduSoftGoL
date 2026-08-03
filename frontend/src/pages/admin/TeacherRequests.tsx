import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../auth/AuthContext';
import { CheckCircle, XCircle, Clock, User } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TeacherRequests() {
  const [requests, setRequests] = useState<any[]>([]);
  const { token } = useAuth();

  const fetchRequests = () => {
    axios.get('http://localhost:8080/api/admin/teacher-requests', {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setRequests(res.data.requests || []));
  };

  useEffect(() => { fetchRequests(); }, [token]);

  const handleAction = async (id: number, action: 'approve' | 'reject') => {
    try {
      await axios.post(`http://localhost:8080/api/admin/teacher-requests/${id}/${action}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(action === 'approve' ? 'Đã phê duyệt!' : 'Đã từ chối!');
      fetchRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.error || err.message);
    }
  };

  const statusColor: Record<string, string> = {
    Pending: '#f59e0b', Approved: '#10b981', Rejected: '#ef4444'
  };
  const statusIcon = { Pending: <Clock size={16} />, Approved: <CheckCircle size={16} />, Rejected: <XCircle size={16} /> };

  return (
    <div className="page-container">
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">Yêu cầu Tài khoản Giáo viên</h1>
          <p className="page-subtitle">Phê duyệt hoặc từ chối các yêu cầu đăng ký</p>
        </div>
        <User size={32} color="#8b5cf6" />
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Họ tên</th>
              <th>Email</th>
              <th>Điện thoại</th>
              <th>Cấp học</th>
              <th>Ngày gửi</th>
              <th>Trạng thái</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {requests.map(r => (
              <tr key={r.id}>
                <td><strong>{r.full_name}</strong></td>
                <td>{r.email}</td>
                <td>{r.phone}</td>
                <td>{r.education_level}</td>
                <td>{new Date(r.created_at).toLocaleDateString('vi-VN')}</td>
                <td>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: statusColor[r.status], fontWeight: 600 }}>
                    {statusIcon[r.status as keyof typeof statusIcon]} {r.status}
                  </span>
                </td>
                <td>
                  {r.status === 'Pending' && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn-primary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.85rem' }} onClick={() => handleAction(r.id, 'approve')}>
                        Duyệt
                      </button>
                      <button className="btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.85rem', color: '#ef4444' }} onClick={() => handleAction(r.id, 'reject')}>
                        Từ chối
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {requests.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem' }}>Chưa có yêu cầu nào.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
