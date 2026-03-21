/**
 * Navbar component — shown on authenticated pages
 */

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/');
  };

  return (
    <nav style={{
      background: 'var(--white)',
      borderBottom: '1px solid var(--slate-100)',
      padding: '0 1.25rem',
      height: '60px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: 'var(--shadow-sm)',
    }}>
      {/* Logo */}
      <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{
          background: 'var(--red)',
          color: 'white',
          width: 32, height: 32,
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 700, fontSize: '0.9rem',
        }}>M</span>
        <span style={{ fontWeight: 600, fontSize: '1.05rem', color: 'var(--slate-900)' }}>MedQR</span>
      </Link>

      {/* Nav links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {user ? (
          <>
            <Link to="/dashboard" style={{ fontSize: '0.9rem', color: 'var(--slate-600)', textDecoration: 'none', fontWeight: 500 }}>
              Dashboard
            </Link>
            <span style={{ fontSize: '0.8rem', color: 'var(--slate-400)' }}>{user.email}</span>
            <button onClick={handleLogout} className="btn btn--ghost" style={{ padding: '0.4rem 0.875rem', fontSize: '0.875rem' }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ fontSize: '0.9rem', color: 'var(--slate-600)', textDecoration: 'none', fontWeight: 500 }}>Login</Link>
            <Link to="/register" className="btn btn--primary" style={{ padding: '0.4rem 0.875rem', fontSize: '0.875rem' }}>Sign up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
