import { NavLink, Outlet, useNavigate, Link, Navigate } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  ClipboardList,
  DoorOpen,
  LayoutDashboard,
  LogOut,
  Users,
  Calendar,
  Bell,
  CreditCard,
  Bot,
  MessageSquare,
  FileSpreadsheet,
  UserCircle
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import Can from '../auth/Can';
import { useTranslation } from 'react-i18next';

export default function AppLayout() {
  const { user, role, logout, token } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  if (!token) return <Navigate to="/login" replace />;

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
            {t('sidebar.dashboard')}
          </NavLink>

          <NavLink to="/edu-ai" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')} style={{ background: 'linear-gradient(90deg, #3b82f6 0%, #8b5cf6 100%)', color: 'white' }}>
            <Bot size={18} />
            Hỏi EduAI
          </NavLink>

          <NavLink to="/messages" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
            <MessageSquare size={18} />
            Tin nhắn
          </NavLink>

          {/* Student Menus */}
          {(role === 'Student' || role === 'Parent') && (
            <>
              <NavLink to="/my-scores" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
                <BookOpen size={18} />
                Kết quả học tập
              </NavLink>
              <NavLink to="/my-schedule" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
                <Calendar size={18} />
                Lịch học / thi
              </NavLink>
              <NavLink to="/my-tuitions" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
                <CreditCard size={18} />
                Học phí
              </NavLink>
            </>
          )}

          {/* Teacher Menus */}
          {(role === 'Teacher' || role === 'HomeroomTeacher') && (
            <NavLink to="/my-classes" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <Users size={18} />
              Lớp phụ trách
            </NavLink>
          )}

          <Can permission="users:read">
            <NavLink to="/users" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <Users size={18} />
              {t('sidebar.users')}
            </NavLink>
          </Can>

          {/* Admin Finance Menu */}
          {(role === 'SuperAdmin' || role === 'SchoolAdmin') && (
            <>
              <NavLink to="/admin/tuitions" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
                <CreditCard size={18} />
                Quản lý Tài chính
              </NavLink>
              <NavLink to="/admin/import-export" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
                <FileSpreadsheet size={18} />
                Import / Export
              </NavLink>
              <NavLink to="/admin/teacher-requests" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
                <ClipboardList size={18} />
                Duyệt Giáo viên
              </NavLink>
            </>
          )}

          <Can permission="faculties:read">
            <NavLink to="/faculties" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <Building2 size={18} />
              {t('sidebar.faculties')}
            </NavLink>
          </Can>
          <Can permission="classes:read">
            <NavLink to="/classes" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <ClipboardList size={18} />
              {t('sidebar.classes')}
            </NavLink>
          </Can>
          <Can permission="exam_rooms:read">
            <NavLink to="/exam-rooms" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <DoorOpen size={18} />
              {t('sidebar.exam_rooms')}
            </NavLink>
          </Can>
          <Can permission="mock_exams:read">
            <NavLink to="/mock-exams" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <BookOpen size={18} />
              {t('sidebar.mock_exams')}
            </NavLink>
          </Can>
        </nav>
        <div className="sidebar-footer">
          <div className="header-right">
            <Link to="/profile" className="nav-item" style={{ cursor: 'pointer', color: 'inherit', textDecoration: 'none' }} title="Hồ sơ">
              <UserCircle size={22} />
            </Link>
            <Link to="/notifications" className="nav-item" style={{ position: 'relative', cursor: 'pointer', marginRight: '1rem', color: 'inherit', textDecoration: 'none' }}>
              <Bell size={20} />
              <span style={{ position: 'absolute', top: 5, right: -5, background: 'red', color: 'white', fontSize: '0.6rem', padding: '0.1rem 0.3rem', borderRadius: '10px' }}>3</span>
            </Link>
            <button className="lang-toggle" onClick={() => i18n.changeLanguage('vi')} disabled={i18n.language === 'vi'}>
              VI
            </button>
            <button className="lang-toggle" onClick={() => i18n.changeLanguage('en')} disabled={i18n.language === 'en'}>
              EN
            </button>
            <div className="user-profile">
              <span className="user-name">{user?.full_name}</span>
              <span className="user-role">{role}</span>
            </div>
            <button className="logout-btn" onClick={handleLogout} title={t('sidebar.logout')}>
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </aside>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
