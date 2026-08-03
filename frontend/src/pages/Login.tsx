import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
        <LogIn size={48} color="#38bdf8" />
      </div>
      <h2 className="auth-title">Cổng Thông Tin EduSoft</h2>
      <p className="auth-subtitle">Chào mừng bạn trở lại! Vui lòng đăng nhập vào tài khoản.</p>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleLogin}>
        <div className="input-group">
          <label>Địa chỉ Email</label>
          <input
            type="email"
            className="input-field"
            placeholder="admin@edusoft.com"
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
          />
        </div>

        <button type="submit" className="auth-button" disabled={loading}>
          {loading ? 'Đang xác thực...' : 'Đăng Nhập'}
        </button>
      </form>

      <div className="auth-links" style={{ marginTop: '20px' }}>
        Chưa có tài khoản? <Link to="/register">Đăng ký tại đây</Link>
      </div>
      <div style={{ textAlign: 'center', marginTop: '10px' }}>
        <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: '#64748b' }}>Quên mật khẩu?</Link>
      </div>

      <div style={{ marginTop: '30px', borderTop: '1px solid #ccc', paddingTop: '20px' }}>
        <p style={{ textAlign: 'center', marginBottom: '10px', color: '#666' }}>Hoặc đăng nhập bằng</p>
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
