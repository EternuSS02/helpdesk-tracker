import { useEffect, useState } from "react";
import { api } from "./api";
import { STATUSES, STATUS_LABELS } from "./constants";
import RequestList from "./components/RequestList";
import RequestDetail from "./components/RequestDetail";
import NewRequestForm from "./components/NewRequestForm";
import Button from "./components/Button";
import {inputClass} from "./lib/ui";
import StatsPanel from "./components/StatsPanel";

export default function App() {
  const [requests, setRequests] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [drafts, setDrafts] = useState({});

  const handleCreated = (created) => {
    setShowForm(false);
    setSelectedId(created.id);
    setReloadKey((k) => k + 1);
  };

  const handleSelect = (id) => {
    setSelectedId(id);
    setShowForm(false);
  };

  const changeFilter = (value) => {
    setStatus(value);
    setLoading(true);
    setError(null);
  };

  useEffect(() => {
    let ignore = false;

    api
      .list(status)
      .then((data) => {
        if (!ignore) setRequests(data);
      })
      .catch((e) => {
        if (!ignore) setError(e.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [status, reloadKey]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <h1 className="text-lg font-semibold text-gray-900">Helpdesk</h1>
          <Button
            onClick={() => setShowForm(true)}
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-gray-700"
          >
            New request
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="db-6">
            <StatsPanel reloadKey={reloadKey} />
          </div>
          <select
            value={status}
            onChange={(e) => changeFilter(e.target.value)}
            className={inputClass}
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          {!loading && !error && (
            <span className="text-sm text-gray-500">
              {requests.length} {requests.length === 1 ? "request" : "requests"}
            </span>
          )}
        </div>

        <div className="mt-4 grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div>
            {loading && <p className="text-sm text-gray-500">Loading…</p>}
            {error && (
              <p className="text-sm text-red-600">
                Couldn't load requests: {error}
              </p>
            )}
            {!loading && !error && requests.length === 0 && (
              <p className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
                No requests here yet.
              </p>
            )}
            {requests.length > 0 && (
              <RequestList
                requests={requests}
                selectedId={selectedId}
                onSelect={handleSelect}
              />
            )}
          </div>

          <div>
            {showForm ? (
              <NewRequestForm
                onCreated={handleCreated}
                onCancel={() => setShowForm(false)}
              />
            ) : selectedId ? (
              <RequestDetail
                key={selectedId}
                id={selectedId}
                draft={drafts[selectedId] ?? ""}
                onDraftChange={(text) =>
                  setDrafts((d) => ({ ...d, [selectedId]: text }))
                }
                onChanged={() => setReloadKey((k) => k + 1)}
              />
            ) : (
              <p className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
                Select a request to see its details.
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
