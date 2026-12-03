const STYLES = {
  Urgent: { dot: 'bg-red-500', text: 'font-medium text-red-700' },
  High: { dot: 'bg-orange-400', text: 'text-orange-700' },
  Normal: { dot: 'bg-gray-300', text: 'text-gray-500' },
  Low: { dot: 'bg-gray-200', text: 'text-gray-400' },
};

export default function PriorityIndicator({ priority }) {
  const s = STYLES[priority] ?? STYLES.Normal;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs ${s.text}`}>
      <span className={`size-2 rounded-full ${s.dot}`} />
      {priority}
    </span>
  );
}