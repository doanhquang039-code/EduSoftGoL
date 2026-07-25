import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  ClipboardList,
  DoorOpen,
  LayoutDashboard,
  LogOut,
  Users,
  Globe
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import Can from '../auth/Can';
import { useTranslation } from 'react-i18next';

export default function AppLayout() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'vi' ? 'en' : 'vi';
    i18n.changeLanguage(newLang);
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

          {/* Student Menus */}
          {(role === 'Student' || role === 'Parent') && (
            <>
              <NavLink to="/my-scores" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
                <BookOpen size={18} />
                Kết quả học tập
              </NavLink>
              <NavLink to="/my-schedule" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
                <LayoutDashboard size={18} />
                Lịch học / thi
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
          <div className="sidebar-user" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong>{user?.full_name}</strong>
              <span style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8' }}>
                {t(`roles.${role}`)}
              </span>
            </div>
            <button className="btn-secondary" style={{ padding: '0.2rem 0.4rem', border: 'none', background: 'transparent' }} onClick={toggleLanguage} title="Change Language">
              <Globe size={18} color="#94a3b8" />
            </button>
          </div>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} /> {t('sidebar.logout')}
          </button>
        </div>
      </aside>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
