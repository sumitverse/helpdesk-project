import React, { useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiFetch } from '../api';
import AuthContext from '../AuthContext';
import './TicketDetail.css';

export default function TicketDetail() {
  const { id } = useParams();
  const { token, user } = useContext(AuthContext);
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [err, setErr] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({});
  const [commentText, setCommentText] = useState('');

  const load = async () => {
    try {
      const data = await apiFetch(`/tickets/${id}`, { token });
      setTicket(data.ticket);
      setForm({
        title: data.ticket.title,
        description: data.ticket.description,
        priority: data.ticket.priority,
        version: data.ticket.version
      });
      setComments(data.comments || []);
    } catch (e) {
      setErr(e.message || 'Error loading ticket');
    }
  };

  useEffect(() => { load(); }, [id]);

  const save = async () => {
    try {
      const body = { version: form.version, title: form.title, description: form.description, priority: form.priority };
      const res = await apiFetch(`/tickets/${id}`, { token, method: 'PATCH', body });
      setTicket(res.ticket);
      setForm(prev => ({ ...prev, version: res.ticket.version }));
      setEditMode(false);
      alert('Saved');
    } catch (e) {
      if (e.status === 409) {
        alert('Conflict: ticket was updated by someone else. Reloading.');
        await load();
      } else {
        alert(e.message || 'Error saving');
      }
    }
  };

  const postComment = async () => {
    if (!commentText) return;
    try {
      const res = await apiFetch(`/tickets/${id}/comments`, { token, method: 'POST', body: { text: commentText } });
      setComments(prev => [...prev, res.comment]);
      setForm(prev => ({ ...prev, version: res.ticketVersion }));
      setCommentText('');
    } catch (e) {
      alert(e.message || 'Error posting comment');
    }
  };

  if (err) return <div style={{ color: 'red' }}>{err}</div>;
  if (!ticket) return <div>Loading...</div>;

  return (
    <div className="ticket-detail-container">
      <div className="ticket-detail-card">
        {}
        <div className="ticket-detail-header">
          <h2>{ticket.title}</h2>
          <p>Created by: {ticket.createdBy?.name}</p>
        </div>

        {}
        <div className="ticket-info">
          <label>Status:</label>
          <span className={`ticket-status ${ticket.status.toLowerCase()}`}>{ticket.status}</span>
          <label>Priority:</label>
          <span>{ticket.priority}</span>
          {ticket.slaBreached && <span style={{ color: 'red', marginTop: '5px' }}>SLA Breached</span>}
        </div>

        {}
        {editMode ? (
          <div className="ticket-description">
            <input
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="Title"
            />
            <textarea
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Description"
            />
            <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
              <option>low</option>
              <option>medium</option>
              <option>high</option>
            </select>
            <div className="ticket-actions">
              <button className="resolve-btn" onClick={save}>Save</button>
              <button className="delete-btn" onClick={() => setEditMode(false)}>Cancel</button>
            </div>
          </div>
        ) : (
          <div className="ticket-description">
            <p>{ticket.description}</p>
            <div className="ticket-actions">
              <button className="resolve-btn" onClick={() => setEditMode(true)}>Edit</button>
            </div>
          </div>
        )}

        {}
        <h3 style={{ marginTop: '25px' }}>Timeline</h3>
        <ul>
          {ticket.timeline?.map((t, i) => (
            <li key={i}>{new Date(t.at).toLocaleString()} - {t.action} - {t.note}</li>
          ))}
        </ul>

        {/* Comments */}
        <h3 style={{ marginTop: '25px' }}>Comments</h3>
        <div className="ticket-description">
          <textarea
            value={commentText}
            onChange={e => setCommentText(e.target.value)}
            placeholder="Write comment"
          />
          <div className="ticket-actions">
            <button className="resolve-btn" onClick={postComment}>Post Comment</button>
          </div>
        </div>
        <ul>
          {comments.map(c => (
            <li key={c._id}><b>{c.author?.name}</b> ({new Date(c.createdAt).toLocaleString()}): {c.text}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}