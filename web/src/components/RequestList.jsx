import StatusBadge from './StatusBadge';

export default function RequestList({ requests, selectedId, onSelect }) {
  return (
    <ul className="divide-y rounded border">
      {requests.map((r) => (
        <li key={r.id}>
          <button
            onClick={() => onSelect(r.id)}
            className={`flex w-full items-center justify-between gap-4 p-4 text-left hover:bg-gray-50 ${
              r.id === selectedId ? 'bg-gray-100' : ''
            }`}
          >
            <div>
              <p className="font-medium">{r.title}</p>
              <p className="text-sm text-gray-500">
                {r.category} · {r.requestedBy} · {new Date(r.createdAt).toLocaleString()}
              </p>
            </div>
            <StatusBadge status={r.status} />
          </button>
        </li>
      ))}
    </ul>
  );
}