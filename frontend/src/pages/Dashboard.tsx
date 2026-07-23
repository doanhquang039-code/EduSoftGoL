import { Link } from 'react-router-dom';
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
  const { user, role, permissions } = useAuth();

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
