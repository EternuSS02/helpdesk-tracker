import { useEffect, useState } from 'react';
import { api } from '../api';
import { STATUSES, STATUS_LABELS } from '../constants';
import { timeAgo, fullDate } from '../lib/format';
import { inputClass } from '../lib/ui';
import StatusBadge from './StatusBadge';
import PriorityIndicator from './PriorityIndicator';
import Button from './Button';

const CURRENT_USER = 'Kacper'; // replaced by real login in step 6

const DOT = {
  created: 'bg-gray-400',
  status: 'bg-blue-500',
  comment: 'bg-gray-300',
};

function Time({ iso }) {
  return (
    <time dateTime={iso} title={fullDate(iso)}>
      {timeAgo(iso)}
    </time>
  );
}

export default function RequestDetail({ id, draft, onDraftChange, onChanged }) {
  const [request, setRequest] = useState(null);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);
  const [newStatus, setNewStatus] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let ignore = false;
    api.get(id)
      .then((data) => { if (!ignore) setRequest(data); })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, [id, version]);

  const refresh = () => {
    setVersion((v) => v + 1);
    onChanged();
  };

  const changeStatus = async () => {
    if (!newStatus || busy) return;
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
    if (!draft.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      await api.addComment(id, CURRENT_USER, draft.trim());
      onDraftChange('');
      refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!request && !error) return <p className="text-sm text-gray-500">Loading…</p>;
  if (!request) return <p className="text-sm text-red-600">Couldn't load request: {error}</p>;

  // One timeline: when it was opened, every status change and every comment, oldest first
  const activity = [
    { type: 'created', at: request.createdAt, by: request.requestedBy },
    ...request.history.map((h) => ({ type: 'status', at: h.changedAt, by: h.changedBy, from: h.from, to: h.to })),
    ...request.comments.map((c) => ({ type: 'comment', at: c.createdAt, by: c.author, body: c.body })),
  ].sort((a, b) => new Date(a.at) - new Date(b.at));

  return (
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
      {/* Header: what this ticket is */}
      <div className="border-b border-gray-100 p-5">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-lg font-semibold text-gray-900">{request.title}</h2>
          <StatusBadge status={request.status} />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
          <PriorityIndicator priority={request.priority} />
          <span>{request.category}</span>
          <span>Requested by {request.requestedBy}</span>
          {request.closedAt && <span>Closed <Time iso={request.closedAt} /></span>}
        </div>

        {request.description && (
          <p className="mt-4 whitespace-pre-line text-sm text-gray-700">{request.description}</p>
        )}

        <div className="mt-4 flex gap-2">
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            className={inputClass}
          >
            <option value="">Change status…</option>
            {STATUSES.filter((s) => s !== request.status).map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
          <Button onClick={changeStatus} disabled={!newStatus || busy}>Update</Button>
        </div>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>

      {/* Activity: what happened, in order */}
      <div className="p-5">
        <h3 className="text-sm font-medium text-gray-900">Activity</h3>

        <ol className="relative mt-4 space-y-5 border-l border-gray-200 pl-6">
          {activity.map((item, i) => (
            <li key={`${item.type}-${i}`} className="relative">
              <span
                className={`absolute -left-7.75 top-1 size-3.5 rounded-full border-2 border-white ${DOT[item.type]}`}
              />

              {item.type === 'created' && (
                <p className="text-sm text-gray-600">
                  <span className="font-medium text-gray-900">{item.by}</span> opened this request ·{' '}
                  <Time iso={item.at} />
                </p>
              )}

              {item.type === 'status' && (
                <p className="flex flex-wrap items-center gap-1.5 text-sm text-gray-600">
                  <span className="font-medium text-gray-900">{item.by}</span> changed status
                  <StatusBadge status={item.from} />→<StatusBadge status={item.to} />·{' '}
                  <Time iso={item.at} />
                </p>
              )}

              {item.type === 'comment' && (
                <div>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium text-gray-900">{item.by}</span> commented ·{' '}
                    <Time iso={item.at} />
                  </p>
                  <div className="mt-1.5 whitespace-pre-line rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-800">
                    {item.body}
                  </div>
                </div>
              )}
            </li>
          ))}
        </ol>

        <form onSubmit={addComment} className="mt-6 space-y-2">
          <textarea
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            placeholder="Write a comment…"
            rows={3}
            className={`${inputClass} w-full`}
          />
          <div className="flex justify-end">
            <Button disabled={!draft.trim() || busy}>Comment</Button>
          </div>
        </form>
      </div>
    </div>
  );
}