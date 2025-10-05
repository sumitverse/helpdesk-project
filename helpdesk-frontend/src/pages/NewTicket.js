import React, { useState, useContext } from 'react';
import { apiFetch } from '../api';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../AuthContext';
import './NewTicket.css';

export default function NewTicket() {
  const { token } = useContext(AuthContext);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [slaHours, setSlaHours] = useState('');
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/tickets', {
        token,
        method: 'POST',
        body: { title, description, priority, slaHours },
      });
      nav(`/tickets/${res.ticket._id}`);
    } catch (err) {
      alert(err.message || 'Failed');
    }
  };

  return (
    <div className="new-ticket-container">
      <h2>Create New Ticket</h2>

      <form className="new-ticket-form" onSubmit={submit}>
        <label>Title</label>
        <input
          placeholder="Enter ticket title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <label>Description</label>
        <textarea
          placeholder="Describe your issue"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        ></textarea>

        <label>Priority</label>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <label>SLA Hours (optional)</label>
        <input
          placeholder="Enter hours"
          value={slaHours}
          onChange={(e) => setSlaHours(e.target.value)}
          type="number"
        />

        <button type="submit">Create Ticket</button>
      </form>
    </div>
  );
}
