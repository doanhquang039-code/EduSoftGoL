import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';

export default function Register() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [educationLevel, setEducationLevel] = useState('Tiểu học');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Teacher request states
  const [showTeacherRequest, setShowTeacherRequest] = useState(false);
  const [teacherPhone, setTeacherPhone] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/auth/register', { 
        full_name: fullName, 
        email, 
        password, 
        education_level: educationLevel 
      });
      toast.success('Đăng ký thành công! Vui lòng kiểm tra email để xác minh tài khoản.');
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Đăng ký thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleTeacherRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setRequestMessage('');
    setLoading(true);

    try {
      await api.post('/auth/request-teacher', {
        full_name: fullName,
        email,
        phone: teacherPhone,
        education_level: educationLevel
      });
      setRequestMessage('Yêu cầu của bạn đã được gửi thành công.');
      setShowTeacherRequest(false);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Gửi yêu cầu thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
        <UserPlus size={48} color="#a78bfa" />
      </div>
      <h2 className="auth-title">Tạo Tài Khoản</h2>
      <p className="auth-subtitle">Tham gia hệ sinh thái EduSoft ngay hôm nay.</p>

      {error && <div className="error-message">{error}</div>}
      {requestMessage && <div style={{ color: 'green', marginBottom: '1rem', textAlign: 'center' }}>{requestMessage}</div>}

      <form onSubmit={handleRegister} style={{ display: showTeacherRequest ? 'none' : 'block' }}>
        <div className="input-group">
          <label>Họ và Tên</label>
          <input
            type="text"
            className="input-field"
            placeholder="Ví dụ: Nguyễn Văn A"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </div>

        <div className="input-group">
          <label>Địa chỉ Email</label>
          <input
            type="email"
            className="input-field"
            placeholder="nguyenvana@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="input-group">
          <label>Mật khẩu</label>
          <input
            type="password"
            className="input-field"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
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

        <button type="submit" className="auth-button" disabled={loading}>
          {loading ? 'Đang xử lý...' : 'Đăng Ký'}
        </button>

        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
          <button 
            type="button" 
            onClick={() => setShowTeacherRequest(true)}
            style={{ background: 'none', border: 'none', color: '#a78bfa', textDecoration: 'underline', cursor: 'pointer' }}
          >
            Bạn là giáo viên? Yêu cầu cấp tài khoản
          </button>
        </div>
      </form>

      {showTeacherRequest && (
        <form onSubmit={handleTeacherRequest}>
          <p style={{ marginBottom: '1rem', textAlign: 'center', fontSize: '0.9rem', color: '#666' }}>
            Vui lòng điền thông tin để quản trị viên cấp tài khoản Giáo viên.
          </p>
          <div className="input-group">
            <label>Họ và Tên</label>
            <input
              type="text"
              className="input-field"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label>Email liên hệ</label>
            <input
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label>Số điện thoại</label>
            <input
              type="tel"
              className="input-field"
              value={teacherPhone}
              onChange={(e) => setTeacherPhone(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label>Cấp học giảng dạy</label>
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
          
          <button type="submit" className="auth-button" disabled={loading} style={{ marginBottom: '1rem' }}>
            {loading ? 'Đang gửi...' : 'Gửi yêu cầu'}
          </button>
          <button 
            type="button" 
            className="auth-button" 
            style={{ backgroundColor: '#ccc' }} 
            onClick={() => setShowTeacherRequest(false)}
          >
            Trở lại đăng ký
          </button>
        </form>
      )}

      <div className="auth-links" style={{ marginTop: '20px' }}>
        Đã có tài khoản? <Link to="/login">Đăng nhập tại đây</Link>
      </div>

      <div style={{ marginTop: '30px', borderTop: '1px solid #ccc', paddingTop: '20px' }}>
        <p style={{ textAlign: 'center', marginBottom: '10px', color: '#666' }}>Hoặc đăng ký nhanh bằng</p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <a href="http://localhost:8080/api/auth/google" className="oauth-btn" style={oauthBtnStyle}>
            Google
          </a>
          <a href="http://localhost:8080/api/auth/github" className="oauth-btn" style={oauthBtnStyle}>
            GitHub
          </a>
          <a href="http://localhost:8080/api/auth/linkedin" className="oauth-btn" style={oauthBtnStyle}>
            LinkedIn
          </a>
        </div>
      </div>
    </div>
  );
}

const oauthBtnStyle = {
  display: 'inline-block',
  padding: '10px 15px',
  backgroundColor: '#f1f5f9',
  color: '#334155',
  textDecoration: 'none',
  borderRadius: '4px',
  fontWeight: 'bold',
  border: '1px solid #cbd5e1',
  transition: 'background-color 0.2s'
};
