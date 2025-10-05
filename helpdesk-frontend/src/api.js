const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000/api';

export async function apiFetch(path, { token, method='GET', body } = {}) {
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }
  const res = await fetch(`${API_BASE}${path}`, { method, headers, body });
  const data = await res.json().catch(()=>({}));
  if (!res.ok) throw { status: res.status, message: data.message || 'Error', data };
  return data;
}
