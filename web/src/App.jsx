import { useEffect, useState } from 'react';
import { api } from './api';
import {STATUSES} from './constants';
import RequestList  from './components/RequestList';
import RequestDetail from './components/RequestDetail';

export default function App() {
  const [requests, setRequests] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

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
}, [status, reloadKey]);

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

     <div className="mt-6 grid gap-6 md:grid-cols-2">
  <div>
    {loading && <p className="text-gray-500">Loading…</p>}
    {error && <p className="text-red-600">Couldn't load requests: {error}</p>}
    {!loading && !error && requests.length === 0 && (
      <p className="text-gray-500">No requests yet.</p>
    )}
    {requests.length > 0 && (
      <RequestList requests={requests} selectedId={selectedId} onSelect={setSelectedId} />
    )}
  </div>

  <div>
    {selectedId ? (
      <RequestDetail
        key={selectedId}
        id={selectedId}
        onChanged={() => setReloadKey((k) => k + 1)}
      />
    ) : (
      <p className="text-gray-500">Select a request to see its details.</p>
    )}
  </div>
</div>
    </div>
  );
}