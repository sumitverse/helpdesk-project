import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';
import AuthContext from '../AuthContext';
import './Register.css';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { loginWith } = useContext(AuthContext);
  const nav = useNavigate();
  const [err, setErr] = useState('');

  const submit = async e => {
    e.preventDefault();
    try {
      const res = await apiFetch('/auth/register', { 
        method: 'POST', 
        body: { name, email, password } 
      });
      loginWith(res.token, res.user);
      nav('/tickets');
    } catch (e) {
      setErr(e.message || 'Register failed');
    }
  };

  return (
    <div className="register-container">
      <form onSubmit={submit} className="register-form">
        <h2 className="register-title">Create Your Account</h2>
        {err && <div className="error-message">{err}</div>}

        <div className="form-group">
          <input 
            value={name} 
            onChange={e => setName(e.target.value)} 
            placeholder="Full Name" 
            required
          />
        </div>

        <div className="form-group">
          <input 
            value={email} 
            onChange={e => setEmail(e.target.value)} 
            placeholder="Email Address" 
            type="email" 
            required
          />
        </div>

        <div className="form-group">
          <input 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            placeholder="Password" 
            type="password" 
            required
          />
        </div>

        <button type="submit" className="register-btn">Register</button>
      </form>
    </div>
  );
}
