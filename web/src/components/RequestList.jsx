import StatusBadge from './StatusBadge';
import PriorityIndicator from './PriorityIndicator';
import { timeAgo, fullDate } from '../lib/format';

export default function RequestList({ requests, selectedId, onSelect }) {
  return (
    <ul className="divide-y divide-gray-100 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
      {requests.map((r) => {
        const selected = r.id === selectedId;
        return (
          <li key={r.id}>
            <button
              onClick={() => onSelect(r.id)}
              className={`block w-full border-l-4 px-4 py-3 text-left transition hover:bg-gray-50 ${
                selected ? 'border-gray-900 bg-gray-50' : 'border-transparent'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium text-gray-900">{r.title}</p>
                <StatusBadge status={r.status} />
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                <PriorityIndicator priority={r.priority} />
                <span>{r.category}</span>
                <span>{r.requestedBy}</span>
                <span title={fullDate(r.createdAt)}>{timeAgo(r.createdAt)}</span>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}