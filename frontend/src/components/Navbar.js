import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
function Navbar({ user, setIsLoggedIn }) {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    navigate('/');
  };
  return (
    <div className="navbar">
      <div className="navbar-content">
        <h1>Employee Management</h1>
        <div className="navbar-right">
          <div className="navbar-links">
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Dashboard
            </NavLink>
            <NavLink to="/employees" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Employees
            </NavLink>
          </div>
          <span style={{ marginRight: '20px', color: '#333' }}>
            Welcome, <strong>{user?.name}</strong>
          </span>
          <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer' }}>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
export default Navbar;
