import { useEffect, useState } from "react";
import { api } from "../api";
import { formatDuration } from "../lib/format";

function Stat({ label, value }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p>
    </div>
  );
}

export default function StatsPanel({ reloadKey }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let ignore = false;
    api
      .stats()
      .then((s) => {
        if (!ignore) setStats(s);
      })
      .catch(() => {}); // stats are a bonus: if they fail, the panel just stays hidden
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  if (!stats) return null;

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      <Stat label="Open" value={stats.open} />
      <Stat label="Total" value={stats.total} />
      <Stat label="Closed in last 7 days" value={stats.closedLast7Days} />
      <Stat
        label="Avg. time to close"
        value={formatDuration(stats.averageHoursToClose)}
      />
    </div>
  );
}
