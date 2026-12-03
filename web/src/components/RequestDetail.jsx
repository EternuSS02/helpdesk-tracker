import { useEffect, useState } from 'react';
import { api } from '../api';
import { STATUSES } from '../constants';
import StatusBadge from './StatusBadge';

const CURRENT_USER = 'Kacper'; // replaced by real login in step 6

export default function RequestDetail({ id, onChanged }) {
  const [request, setRequest] = useState(null);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);
  const [newStatus, setNewStatus] = useState('');
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let ignore = false;
    api.get(id)
      .then((data) => { if (!ignore) setRequest(data); })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, [id, version]);

  // reload this ticket and tell the parent to reload the list
  const refresh = () => {
    setVersion((v) => v + 1);
    onChanged();
  };

  const changeStatus = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.changeStatus(id, newStatus, CURRENT_USER);
      setNewStatus('');
      refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.addComment(id, CURRENT_USER, comment.trim());
      setComment('');
      refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!request && !error) return <p className="text-gray-500">Loading…</p>;
  if (!request) return <p className="text-red-600">Couldn't load request: {error}</p>;

  return (
    <div className="space-y-6 rounded border p-5">
      <div>
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-xl font-semibold">{request.title}</h2>
          <StatusBadge status={request.status} />
        </div>
        <p className="mt-1 text-sm text-gray-500">
          {request.category} · {request.priority} priority · {request.requestedBy} ·{' '}
          {new Date(request.createdAt).toLocaleString()}
        </p>
        {request.closedAt && (
          <p className="mt-1 text-sm text-gray-500">
            Closed {new Date(request.closedAt).toLocaleString()}
          </p>
        )}
      </div>

      {request.description && <p className="whitespace-pre-line">{request.description}</p>}

      {error && <p className="text-red-600">{error}</p>}

      <section>
        <h3 className="font-medium">Change status</h3>
        <div className="mt-2 flex gap-2">
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            className="rounded border px-3 py-2"
          >
            <option value="">Choose…</option>
            {STATUSES.filter((s) => s !== request.status).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <button
            onClick={changeStatus}
            disabled={!newStatus || busy}
            className="rounded bg-gray-900 px-4 py-2 text-white disabled:opacity-40"
          >
            Update
          </button>
        </div>
      </section>

      <section>
        <h3 className="font-medium">History</h3>
        {request.history.length === 0 ? (
          <p className="mt-2 text-sm text-gray-500">No status changes yet.</p>
        ) : (
          <ol className="mt-2 space-y-1 text-sm">
            {request.history.map((h, i) => (
              <li key={i}>
                {h.from} → <b>{h.to}</b> by {h.changedBy},{' '}
                {new Date(h.changedAt).toLocaleString()}
              </li>
            ))}
          </ol>
        )}
      </section>

      <section>
        <h3 className="font-medium">Comments</h3>
        <ul className="mt-2 space-y-3">
          {request.comments.map((c) => (
            <li key={c.id} className="rounded bg-gray-50 p-3 text-sm">
              <p>{c.body}</p>
              <p className="mt-1 text-gray-500">
                {c.author}, {new Date(c.createdAt).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
        <form onSubmit={addComment} className="mt-3 space-y-2">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment…"
            rows={3}
            className="w-full rounded border p-3"
          />
          <button
            disabled={!comment.trim() || busy}
            className="rounded bg-gray-900 px-4 py-2 text-white disabled:opacity-40"
          >
            Add comment
          </button>
        </form>
      </section>
    </div>
  );
}