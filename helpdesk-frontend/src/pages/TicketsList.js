import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api';
import AuthContext from '../AuthContext';
import './TicketList.css'

export default function TicketsList() {
  const { token } = useContext(AuthContext);
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState('');
  const [err, setErr] = useState('');
  const [limit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);

  const load = async () => {
    try {
      const q = `?limit=${limit}&offset=${offset}${search ? `&search=${encodeURIComponent(search)}` : ''}`;
      const data = await apiFetch(`/tickets${q}`, { token });
      setTickets(data.tickets);
      setTotal(data.total);
    } catch (e) {
      setErr(e.message || 'Error loading tickets');
    }
  };

  useEffect(() => { load(); }, [offset]);

  return (
    <div className="tickets-container">
      <div className="tickets-header">
        <h2>🎫 Ticket Dashboard</h2>
        <div className="tickets-search">
          <input
            placeholder="Search tickets..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button onClick={() => { setOffset(0); load(); }}>Search</button>
        </div>
      </div>

      {err && <div className="error">{err}</div>}

      <ul className="tickets-list">
        {tickets.map(t => (
          <li key={t._id} className="ticket-item">
            <Link to={`/tickets/${t._id}`} className="ticket-title">
              <b>{t.title}</b>
            </Link>
            <div className="ticket-meta">
              <span>Status: <b>{t.status}</b></span>
              <span>Priority: <b>{t.priority}</b></span>
              <span>By: <b>{t.createdBy?.name}</b></span>
            </div>
            {t.slaBreached && <div className="sla-breach">⚠️ SLA Breached</div>}
          </li>
        ))}
      </ul>

      <div className="pagination">
        <button
          onClick={() => setOffset(Math.max(0, offset - limit))}
          disabled={offset === 0}
        >
          Prev
        </button>
        <button
          onClick={() => setOffset(offset + limit)}
          disabled={offset + limit >= total}
        >
          Next
        </button>
        <div className="page-info">
          {offset + 1} - {Math.min(offset + limit, total)} of {total}
        </div>
      </div>
    </div>
  );
}
