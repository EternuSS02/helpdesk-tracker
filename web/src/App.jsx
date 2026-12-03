import { useEffect, useState } from 'react';
import { api } from './api';

const STATUSES = ['New', 'InProgress', 'WaitingForVendor', 'Resolved', 'Closed'];

export default function App() {
  const [requests, setRequests] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const changeFilter = (value) => {
  setStatus(value);
  setLoading(true);
  setError(null);
};

  useEffect(() => {
  let ignore = false;

  api.list(status)
    .then((data) => { if (!ignore) setRequests(data); })
    .catch((e) => { if (!ignore) setError(e.message); })
    .finally(() => { if (!ignore) setLoading(false); });

  return () => { ignore = true; };
}, [status]);

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-semibold">Helpdesk</h1>

      <select
        value={status}
        onChange={(e) => changeFilter(e.target.value)}
        className="mt-4 rounded border px-3 py-2"
      >
        <option value="">All statuses</option>
        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>

      {loading && <p className="mt-6 text-gray-500">Loading…</p>}
      {error && <p className="mt-6 text-red-600">Couldn't load requests: {error}</p>}
      {!loading && !error && requests.length === 0 && (
        <p className="mt-6 text-gray-500">No requests yet.</p>
      )}

      <ul className="mt-6 divide-y rounded border">
        {requests.map((r) => (
          <li key={r.id} className="flex items-center justify-between p-4">
            <div>
              <p className="font-medium">{r.title}</p>
              <p className="text-sm text-gray-500">
                {r.category} · {r.requestedBy} · {new Date(r.createdAt).toLocaleString()}
              </p>
            </div>
            <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">{r.status}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}