import { useEffect, useState } from "react";
import { api } from "./api";
import { STATUSES } from "./constants";
import RequestList from "./components/RequestList";
import RequestDetail from "./components/RequestDetail";
import NewRequestForm from "./components/NewRequestForm";

export default function App() {
  const [requests, setRequests] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [showForm, setShowForm] = useState(false);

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
    <div className="mx-auto max-w-6xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Helpdesk</h1>
        <button
          onClick={() => setShowForm(true)}
          className="rounded bg-gray-900 px-4 py-2 text-white"
        >
          New request
        </button>
      </div>

      <select
        value={status}
        onChange={(e) => changeFilter(e.target.value)}
        className="mt-4 rounded border px-3 py-2"
      >
        <option value="">All statuses</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {/* Left column: the list */}
        <div>
          {loading && <p className="text-gray-500">Loading…</p>}
          {error && (
            <p className="text-red-600">Couldn't load requests: {error}</p>
          )}
          {!loading && !error && requests.length === 0 && (
            <p className="text-gray-500">No requests yet.</p>
          )}
          {requests.length > 0 && (
            <RequestList
              requests={requests}
              selectedId={selectedId}
              onSelect={handleSelect}
            />
          )}
        </div>

        {/* Right column: the form, a ticket's details, or a hint */}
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
              onChanged={() => setReloadKey((k) => k + 1)}
            />
          ) : (
            <p className="text-gray-500">
              Select a request to see its details.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
