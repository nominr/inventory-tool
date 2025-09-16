import React, { useContext, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;
  const role = user.user.role;

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsOpen(false); // collapse menu on logout
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand" onClick={() => {
        navigate('/inventory');
        setIsOpen(false);
      }}>
        NookBook
      </div>

      <button className="navbar-toggle" onClick={() => setIsOpen(!isOpen)}>
        ☰
      </button>

      <div className={`navbar-links ${isOpen ? 'open' : ''}`}>
        <NavLink
          to="/inventory"
          className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
          end
          onClick={() => setIsOpen(false)}
        >
          Inventory
        </NavLink>

        {role === 'admin' && (
          <NavLink
            to="/inventory/archived"
            className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            Archived
          </NavLink>
        )}

        {role === 'admin' && (
          <NavLink
            to="/users"
            className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            Users
          </NavLink>
        )}

        <NavLink
          to="/profile"
          className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
          onClick={() => setIsOpen(false)}
        >
          Profile
        </NavLink>

        <button onClick={handleLogout} className="logout-button">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
