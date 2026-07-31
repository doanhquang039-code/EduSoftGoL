import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Faculties from './pages/Faculties';
import Classes from './pages/Classes';
import ExamRooms from './pages/ExamRooms';
import MockExams from './pages/MockExams';
import OAuthCallback from './pages/OAuthCallback';
import CompleteProfile from './pages/CompleteProfile';
import MyScores from './pages/student/MyScores';
import MySchedule from './pages/student/MySchedule';
import TakeMockExam from './pages/student/TakeMockExam';
import MyTuitions from './pages/student/MyTuitions';
import MyClasses from './pages/teacher/MyClasses';
import Gradebook from './pages/teacher/Gradebook';
import TuitionManager from './pages/admin/TuitionManager';
import NotificationsManager from './pages/admin/NotificationsManager';
import ImportExport from './pages/admin/ImportExport';
import EduAI from './pages/EduAI';
import DirectMessages from './pages/DirectMessages';
import AppLayout from './components/AppLayout';
import { AuthProvider, useAuth } from './auth/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';

function PublicOnly({ children }: { children: React.ReactNode }) {
  const { token, loading } = useAuth();
  if (loading) {
    return (
      <div className="auth-page">
        <div className="auth-container">
          <p className="auth-subtitle">Loading...</p>
        </div>
      </div>
    );
  }
  if (token) {
    return <Navigate to="/dashboard" replace />;
  }
  return <div className="auth-page">{children}</div>;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route
            path="/"
            element={<Landing />}
          />
          <Route
            path="/login"
            element={
              <PublicOnly>
                <Login />
              </PublicOnly>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnly>
                <Register />
              </PublicOnly>
            }
          />
          <Route
            path="/oauth/callback"
            element={<OAuthCallback />}
          />
          <Route
            path="/complete-profile"
            element={
              <ProtectedRoute>
                <CompleteProfile />
              </ProtectedRoute>
            }
          />
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route
              path="/users"
              element={
                <ProtectedRoute permission="users:read">
                  <Users />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/tuitions"
              element={
                <ProtectedRoute>
                  <TuitionManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/import-export"
              element={
                <ProtectedRoute>
                  <ImportExport />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edu-ai"
              element={
                <ProtectedRoute>
                  <EduAI />
                </ProtectedRoute>
              }
            />
            <Route
              path="/messages"
              element={
                <ProtectedRoute>
                  <DirectMessages />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <NotificationsManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/faculties"
              element={
                <ProtectedRoute permission="faculties:read">
                  <Faculties />
                </ProtectedRoute>
              }
            />
            <Route
              path="/classes"
              element={
                <ProtectedRoute permission="classes:read">
                  <Classes />
                </ProtectedRoute>
              }
            />
            <Route
              path="/exam-rooms"
              element={
                <ProtectedRoute permission="exam_rooms:read">
                  <ExamRooms />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mock-exams"
              element={
                <ProtectedRoute permission="mock_exams:read">
                  <MockExams />
                </ProtectedRoute>
              }
            />
            {/* Student Routes */}
            <Route
              path="/my-scores"
              element={
                <ProtectedRoute>
                  <MyScores />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-schedule"
              element={
                <ProtectedRoute>
                  <MySchedule />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-tuitions"
              element={
                <ProtectedRoute>
                  <MyTuitions />
                </ProtectedRoute>
              }
            />
            <Route
              path="/take-mock-exam/:id"
              element={
                <ProtectedRoute>
                  <TakeMockExam />
                </ProtectedRoute>
              }
            />
            {/* Teacher Routes */}
            <Route
              path="/my-classes"
              element={
                <ProtectedRoute>
                  <MyClasses />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/gradebook/:classId"
              element={
                <ProtectedRoute>
                  <Gradebook />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
