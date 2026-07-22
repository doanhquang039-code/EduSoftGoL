import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<div className="auth-container"><h2 className="auth-title">Dashboard</h2><p className="auth-subtitle">Login successful! Dashboard coming soon.</p></div>} />
      </Routes>
    </Router>
  );
}

export default App;
