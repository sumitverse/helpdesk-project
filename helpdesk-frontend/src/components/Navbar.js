import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const nav = useNavigate();

  return (
    <nav className="navbar">
      <div className="nav-links">
        <Link to="/tickets">Tickets</Link>
        {user && <Link to="/tickets/new">New Ticket</Link>}
      </div>

      <div className="nav-right">
        {user ? (
          <>
            <div className="nav-user">
              Hi, <span>{user.name}</span> ({user.role})
            </div>
            <button className="nav-button" onClick={() => { logout(); nav('/login'); }}>
              Logout
            </button>
          </>
        ) : (
          <div className="nav-auth-links">
            <Link to="/login">Login</Link> | <Link to="/register">Register</Link>
          </div>
        )}
      </div>
    </nav>
  );
}