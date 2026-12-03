import { mockApi } from './mockApi';
async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

const realApi = {
  list: (status) => request(`/requests${status ? `?status=${status}` : ''}`),
  get: (id) => request(`/requests/${id}`),
  create: (data) => request('/requests', { method: 'POST', body: JSON.stringify(data) }),
  changeStatus: (id, status, changedBy) =>
    request(`/requests/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, changedBy }) }),
  addComment: (id, author, body) =>
    request(`/requests/${id}/comments`, { method: 'POST', body: JSON.stringify({ author, body }) }),
  stats: () => request('/stats'),
};


export const api = import.meta.env.VITE_MOCK === 'true' ? mockApi : realApi;