import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Faculties from './pages/Faculties';
import Classes from './pages/Classes';
import ExamRooms from './pages/ExamRooms';
import MockExams from './pages/MockExams';
import OAuthCallback from './pages/OAuthCallback';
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
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
