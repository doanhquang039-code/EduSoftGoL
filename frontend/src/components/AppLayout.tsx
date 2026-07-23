import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  ClipboardList,
  DoorOpen,
  LayoutDashboard,
  LogOut,
  Users,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import Can from '../auth/Can';

const ROLE_LABELS: Record<string, string> = {
  SuperAdmin: 'Super Admin',
  EducationDeptAdmin: 'Sở/Phòng GDĐT',
  SchoolAdmin: 'Quản trị trường',
  FacultyDean: 'Trưởng khoa',
  HomeroomTeacher: 'GV Chủ nhiệm',
  Teacher: 'Giáo viên',
  ExamOfficer: 'Cán bộ khảo thí',
  Student: 'Học sinh / SV',
  Parent: 'Phụ huynh',
};

export default function AppLayout() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="sidebar-brand">
          <BookOpen size={22} />
          <span>EduSoft</span>
        </div>
        <nav className="sidebar-nav">
          <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
            <LayoutDashboard size={18} />
            Tổng quan
          </NavLink>
          <Can permission="users:read">
            <NavLink to="/users" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <Users size={18} />
              Người dùng
            </NavLink>
          </Can>
          <Can permission="faculties:read">
            <NavLink to="/faculties" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <Building2 size={18} />
              Khoa / Tổ
            </NavLink>
          </Can>
          <Can permission="classes:read">
            <NavLink to="/classes" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <ClipboardList size={18} />
              Lớp học
            </NavLink>
          </Can>
          <Can permission="exam_rooms:read">
            <NavLink to="/exam-rooms" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <DoorOpen size={18} />
              Phòng thi
            </NavLink>
          </Can>
          <Can permission="mock_exams:read">
            <NavLink to="/mock-exams" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <BookOpen size={18} />
              Đề thi thử
            </NavLink>
          </Can>
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <strong>{user?.full_name}</strong>
            <span>{ROLE_LABELS[role || ''] || role}</span>
          </div>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} /> Đăng xuất
          </button>
        </div>
      </aside>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
