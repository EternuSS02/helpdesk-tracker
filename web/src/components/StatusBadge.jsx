import { STATUS_LABELS } from '../constants';

const STYLES = {
  New: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  InProgress: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  WaitingForVendor: 'bg-purple-50 text-purple-700 ring-purple-600/20',
  Resolved: 'bg-green-50 text-green-700 ring-green-600/20',
  Closed: 'bg-gray-100 text-gray-600 ring-gray-500/20',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STYLES[status] ?? STYLES.Closed}`}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}