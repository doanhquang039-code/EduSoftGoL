import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCheck } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../auth/AuthContext';
import toast from 'react-hot-toast';

export default function CompleteProfile() {
  const [role, setRole] = useState<'Student' | 'Teacher'>('Student');
  const [educationLevel, setEducationLevel] = useState('Tiểu học');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  const { handleOAuthLogin, logout, role: currentRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // If not an OAuthGuest, redirect away
    if (currentRole && currentRole !== 'OAuthGuest') {
      navigate('/dashboard');
    }
  }, [currentRole, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const { data } = await api.post('/auth/complete-profile', {
        role,
        education_level: educationLevel,
        phone
      });
      
      if (role === 'Student') {
        toast.success('Cập nhật hồ sơ thành công! Đang chuyển hướng...');
        // Update token to get new role
        handleOAuthLogin(data.token);
        window.location.href = '/dashboard';
      } else {
        setMessage('Yêu cầu đã được gửi. Bạn sẽ được đăng xuất để chờ duyệt.');
        toast.success('Yêu cầu đã được gửi. Bạn sẽ được đăng xuất để chờ duyệt.');
        setTimeout(() => {
          logout();
          navigate('/');
        }, 3000);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Cập nhật thất bại. Vui lòng thử lại.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container" style={{ maxWidth: '500px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
          <UserCheck size={48} color="#a78bfa" />
        </div>
        <h2 className="auth-title">Hoàn Thiện Hồ Sơ</h2>
        <p className="auth-subtitle">Bạn đăng nhập bằng mạng xã hội. Vui lòng chọn vai trò của bạn để tiếp tục.</p>

        {error && <div className="error-message">{error}</div>}
        {message && <div style={{ color: 'green', marginBottom: '1rem', textAlign: 'center' }}>{message}</div>}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Bạn là:</label>
            <div style={{ display: 'flex', gap: '20px', marginTop: '10px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input 
                  type="radio" 
                  name="role" 
                  value="Student" 
                  checked={role === 'Student'}
                  onChange={() => setRole('Student')}
                />
                Học sinh / Sinh viên
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input 
                  type="radio" 
                  name="role" 
                  value="Teacher" 
                  checked={role === 'Teacher'}
                  onChange={() => setRole('Teacher')}
                />
                Giáo viên
              </label>
            </div>
          </div>

          <div className="input-group">
            <label>Cấp học</label>
            <select 
              className="input-field" 
              value={educationLevel} 
              onChange={(e) => setEducationLevel(e.target.value)}
            >
              <option value="Tiểu học">Tiểu học</option>
              <option value="Trung học cơ sở">Trung học cơ sở</option>
              <option value="Trung học phổ thông">Trung học phổ thông</option>
              <option value="Đại học">Đại học</option>
            </select>
          </div>

          {role === 'Teacher' && (
            <div className="input-group">
              <label>Số điện thoại liên hệ</label>
              <input
                type="tel"
                className="input-field"
                placeholder="Để admin liên hệ xác nhận"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          )}

          <button type="submit" className="auth-button" disabled={loading} style={{ marginTop: '20px' }}>
            {loading ? 'Đang xử lý...' : 'Xác nhận và Tiếp tục'}
          </button>
        </form>
      </div>
    </div>
  );
}
