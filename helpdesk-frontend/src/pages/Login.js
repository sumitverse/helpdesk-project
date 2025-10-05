import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';
import AuthContext from '../AuthContext';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { loginWith } = useContext(AuthContext);
  const nav = useNavigate();
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/auth/login', {
        method: 'POST',
        body: { email, password }
      });
      loginWith(res.token, res.user);
      nav('/tickets');
    } catch (e) {
      setErr(e.message || 'Login failed');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">Welcome Back 👋</h2>
        <p className="login-subtitle">Login to manage support tickets</p>

        {err && <div style={{ color: 'red', marginBottom: '10px' }}>{err}</div>}

        <form onSubmit={submit}>
          <input
            type="email"
            className="login-input"
            placeholder="Enter your email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            className="login-input"
            placeholder="Enter your password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          <button type="submit" className="login-button">Sign In</button>
        </form>

        <div className="login-footer">
          Don't have an account? <a href="/register">Register</a>
        </div>
      </div>
    </div>
  );
}
