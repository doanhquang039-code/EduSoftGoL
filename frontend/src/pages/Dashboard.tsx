import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../auth/AuthContext';
import Can from '../auth/Can';

const ROLE_HINTS: Record<string, string> = {
  SuperAdmin: 'Toàn quyền hệ thống — quản lý mọi trường và RBAC.',
  EducationDeptAdmin: 'Giám sát Sở/Phòng: xem khoa, lớp, phòng thi, báo cáo.',
  SchoolAdmin: 'Quản trị trường: người dùng, khoa, lớp, khảo thí.',
  FacultyDean: 'Trưởng khoa/tổ: quản lý khoa và lớp thuộc đơn vị.',
  HomeroomTeacher: 'GVCN: quản lý lớp chủ nhiệm và theo dõi học sinh.',
  Teacher: 'Giáo viên: xem lớp, khoa, đề thi thử và điểm.',
  ExamOfficer: 'Cán bộ khảo thí: phòng thi và đề thi thử.',
  Student: 'Học sinh/SV: xem lớp và đề thi thử đã công bố.',
  Parent: 'Phụ huynh: theo dõi lớp và đề thi liên quan con.',
};

const MODULES = [
  { path: '/faculties', permission: 'faculties:read', title: 'Khoa / Tổ', desc: 'Cơ cấu chuyên môn' },
  { path: '/classes', permission: 'classes:read', title: 'Lớp học', desc: 'Lớp từ tiểu học đến ĐH' },
  { path: '/exam-rooms', permission: 'exam_rooms:read', title: 'Phòng thi', desc: 'Phòng tổ chức thi' },
  { path: '/mock-exams', permission: 'mock_exams:read', title: 'Đề thi thử', desc: 'Ngân hàng đề thi thử' },
  { path: '/users', permission: 'users:read', title: 'Người dùng', desc: 'Tài khoản trong hệ thống' },
];

export default function Dashboard() {
  const { user, token, role, permissions } = useAuth();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    if (['SuperAdmin', 'SchoolAdmin', 'ExamOfficer', 'EducationDeptAdmin'].includes(role || '')) {
      axios.get('http://localhost:8080/api/admin/analytics', {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => setStats(res.data))
      .catch(console.error);
    }
  }, [role, token]);

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Xin chào, {user?.full_name}</h1>
          <p>{ROLE_HINTS[role || ''] || 'Bảng điều khiển EduSoft.'}</p>
        </div>
      </header>

      <div className="stat-grid">
        <div className="stat-card">
          <span className="muted">Vai trò</span>
          <strong>{role}</strong>
        </div>
        <div className="stat-card">
          <span className="muted">Quyền</span>
          <strong>{permissions.length}</strong>
        </div>
      </div>

      <section className="module-grid">
        {MODULES.map((m) => (
          <Can key={m.path} permission={m.permission}>
            <Link to={m.path} className="module-card">
              <h3>{m.title}</h3>
              <p>{m.desc}</p>
            </Link>
          </Can>
        ))}
      </section>

      {stats && (
        <div className="panel" style={{ marginTop: '2rem' }}>
          <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem' }}>Thống kê Toàn hệ thống (Analytics)</h3>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '12px', flex: 1, minWidth: '200px', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#3b82f6' }}>{stats.total_users}</div>
              <div style={{ color: '#64748b' }}>Người dùng</div>
            </div>
            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '12px', flex: 1, minWidth: '200px', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#10b981' }}>{stats.total_schools}</div>
              <div style={{ color: '#64748b' }}>Trường học</div>
            </div>
            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '12px', flex: 1, minWidth: '200px', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#8b5cf6' }}>{stats.total_exams}</div>
              <div style={{ color: '#64748b' }}>Đề thi thử</div>
            </div>
          </div>
        </div>
      )}

      <div className="panel">
        <h3 style={{ marginBottom: '0.75rem' }}>Permissions của bạn</h3>
        <div className="perm-chips">
          {permissions.length === 0 ? (
            <span className="muted">Không có permission tường minh (SuperAdmin bypass).</span>
          ) : (
            permissions.map((p) => (
              <span key={p} className="badge">
                {p}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
