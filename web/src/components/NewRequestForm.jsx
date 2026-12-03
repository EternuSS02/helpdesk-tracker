import { useState } from "react";
import { api } from "../api";
import { CATEGORIES, PRIORITIES } from "../constants";

const EMPTY = {
  title: "",
  description: "",
  category: "Hardware",
  priority: "Normal",
  requestedBy: "",
};

export default function NewRequestForm({ onCreated, onCancel }) {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const update = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const canSubmit = form.title.trim() && form.requestedBy.trim() && !busy;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const created = await api.create({
        ...form,
        title: form.title.trim(),
        requestedBy: form.requestedBy.trim(),
      });
      onCreated(created);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4 rounded border p-5">
      <h2 className="text-xl font-semibold">New request</h2>

      {error && <p className="text-red-600">{error}</p>}

      <label className="block">
        <span className="text-sm font-medium">Title</span>
        <input
          value={form.title}
          onChange={update("title")}
          maxLength={200}
          className="mt-1 w-full rounded border px-3 py-2"
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium">Description</span>
        <textarea
          value={form.description}
          onChange={update("description")}
          rows={4}
          className="mt-1 w-full rounded border px-3 py-2"
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="block">
          <span className="text-sm font-medium">Category</span>
          <select
            value={form.category}
            onChange={update("category")}
            className="mt-1 w-full rounded border px-3 py-2"
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-medium">Priority</span>
          <select
            value={form.priority}
            onChange={update("priority")}
            className="mt-1 w-full rounded border px-3 py-2"
          >
            {PRIORITIES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-medium">Requested by</span>
        <input
          value={form.requestedBy}
          onChange={update("requestedBy")}
          className="mt-1 w-full rounded border px-3 py-2" 
        />
      </label>

      <div className="flex gap-2">
        <button
          disabled={!canSubmit}
          className="rounded bg-gray-900 px-4 py-2 text-white disabled:opacity-40"
        >
          Create
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded border px-4 py-2"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
