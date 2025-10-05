import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import TicketsList from './pages/TicketsList';
import NewTicket from './pages/NewTicket';
import TicketDetail from './pages/TicketDetail';
import AuthContext from './AuthContext';
import './App.css'

export default function App(){
  const { user } = useContext(AuthContext);
  return (
    <div>
      <Navbar />
      <div style={{ padding: 16 }}>
        <Routes>
          <Route path="/" element={<Navigate to="/tickets" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/tickets" element={ user ? <TicketsList /> : <Navigate to="/login" /> } />
          <Route path="/tickets/new" element={ user ? <NewTicket /> : <Navigate to="/login" /> } />
          <Route path="/tickets/:id" element={ user ? <TicketDetail /> : <Navigate to="/login" /> } />
        </Routes>
      </div>
    </div>
  );
}
