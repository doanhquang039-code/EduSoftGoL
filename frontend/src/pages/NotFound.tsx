import { Link } from 'react-router-dom';
import { Home, AlertTriangle } from 'lucide-react';

export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', textAlign: 'center', padding: '2rem' }}>
      {/* Animated 404 */}
      <div style={{ fontSize: '8rem', fontWeight: '900', background: 'linear-gradient(135deg, #667eea, #764ba2)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1, marginBottom: '1rem' }}>
        404
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', marginBottom: '1rem' }}>
        <AlertTriangle size={24} color="#f59e0b" />
        <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: '#1e293b' }}>Trang không tồn tại</h1>
      </div>
      
      <p style={{ color: '#64748b', maxWidth: '400px', lineHeight: '1.6', marginBottom: '2.5rem' }}>
        Xin lỗi, chúng tôi không tìm thấy trang bạn yêu cầu. Có thể đường dẫn bị sai hoặc trang đã bị xóa.
      </p>
      
      <Link
        to="/dashboard"
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', textDecoration: 'none', padding: '0.9rem 2rem', borderRadius: '12px', fontWeight: 700, fontSize: '1rem', boxShadow: '0 8px 20px rgba(102, 126, 234, 0.4)', transition: 'transform 0.2s' }}
        onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
      >
        <Home size={20} /> Về Trang chủ
      </Link>
    </div>
  );
}
