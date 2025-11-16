import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);

  if (!user) return null;

  const getDashboardPath = () => {
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'teacher') return '/teacher/dashboard';
    if (user.role === 'student') return '/student/dashboard';
    return '/login';
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to={getDashboardPath()} className="nav-logo">
          Test Management System
        </Link>
        <div className="nav-menu">
          <span className="nav-user">Welcome, {user.name} ({user.role})</span>
          <button onClick={logout} className="nav-logout">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

