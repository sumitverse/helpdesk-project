import React, { createContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(()=> {
    const raw = localStorage.getItem('helpdesk_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [token, setToken] = useState(()=> localStorage.getItem('helpdesk_token'));

  useEffect(()=>{
    if (token) localStorage.setItem('helpdesk_token', token); else localStorage.removeItem('helpdesk_token');
    if (user) localStorage.setItem('helpdesk_user', JSON.stringify(user)); else localStorage.removeItem('helpdesk_user');
  }, [user, token]);

  const loginWith = (token, user) => { setToken(token); setUser(user); };
  const logout = () => { setToken(null); setUser(null); };

  return <AuthContext.Provider value={{ user, token, loginWith, logout }}>{children}</AuthContext.Provider>;
}

export default AuthContext;
