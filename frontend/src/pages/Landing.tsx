import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Users, BarChart3, ShieldCheck, ArrowRight, Zap, Globe } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useTranslation } from 'react-i18next';

export default function Landing() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const handleGetStarted = () => {
    if (token) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'vi' ? 'en' : 'vi';
    i18n.changeLanguage(newLang);
  };

  return (
    <div className="landing-page">
      {/* Navbar */}
      <nav className="landing-nav">
        <div className="landing-nav-content">
          <div className="brand" onClick={() => navigate('/')}>
            <div className="brand-icon">
              <BookOpen size={24} color="#38bdf8" />
            </div>
            <span className="brand-text">EduSoft</span>
          </div>
          <div className="nav-actions">
            <button className="btn-secondary" style={{ padding: '0.4rem 0.8rem' }} onClick={toggleLanguage} title="Change Language">
              <Globe size={18} style={{ marginRight: 4 }} />
              {i18n.language.toUpperCase()}
            </button>
            {token ? (
              <>
                <button className="btn-secondary" onClick={handleLogout}>
                  {t('landing.logout')}
                </button>
                <button className="btn-primary" onClick={() => navigate('/dashboard')}>
                  {t('landing.dashboard')}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link">{t('landing.login')}</Link>
                <Link to="/register" className="btn-primary">{t('landing.register')}</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <Zap size={16} color="#fbbf24" />
            <span>{t('landing.new_badge')}</span>
          </div>
          <h1 className="hero-title">
            {t('landing.title')} <br />
            <span className="text-gradient">{t('landing.comprehensive')}</span>
          </h1>
          <p className="hero-subtitle">
            {t('landing.subtitle')}
          </p>
          <div className="hero-buttons">
            <button className="btn-primary hero-btn" onClick={handleGetStarted}>
              {t('landing.discover')} <ArrowRight size={20} />
            </button>
            <button className="btn-secondary hero-btn" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>
              {t('landing.features')}
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <h2 className="section-title">Tại Sao Chọn EduSoft?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon" style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8' }}>
              <Users size={32} />
            </div>
            <h3>Quản lý Đa Cấp Học</h3>
            <p>Hỗ trợ đầy đủ từ hệ phổ thông (K-12) tới đào tạo Tín chỉ Đại học. Quản lý lớp học, môn học linh hoạt.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon" style={{ background: 'rgba(167, 139, 250, 0.15)', color: '#a78bfa' }}>
              <BarChart3 size={32} />
            </div>
            <h3>Khảo Thí & Phân Tích</h3>
            <p>Tổ chức thi thử, thi chính thức và chấm điểm tự động. Báo cáo phân tích chuyên sâu năng lực học sinh.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon" style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#4ade80' }}>
              <ShieldCheck size={32} />
            </div>
            <h3>Phân Quyền Chặt Chẽ</h3>
            <p>Hệ thống RBAC bảo mật cao. Quản trị viên Sở/Phòng, Hiệu trưởng, Tổ trưởng có các phân quyền khác biệt.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="brand" style={{ marginBottom: '1rem' }}>
            <BookOpen size={24} color="#38bdf8" />
            <span className="brand-text">EduSoft</span>
          </div>
          <p className="footer-text">© 2026 EduSoft Platform. Nền tảng Giáo dục Quốc gia.</p>
        </div>
      </footer>
    </div>
  );
}
