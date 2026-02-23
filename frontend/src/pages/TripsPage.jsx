import { useEffect, useState } from "react";
import { fetchTrips, createTrip, updateTrip, deleteTrip } from "../services/api";
import { Link } from "react-router-dom";

const EMPTY_FORM = { name: "", description: "", start_date: "", end_date: "", travel_mode: "" };

export default function TripsPage() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form state
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadTrips = () => {
    setLoading(true);
    fetchTrips()
      .then(setTrips)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTrips();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await updateTrip(editingId, form);
      } else {
        await createTrip(form);
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      loadTrips();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (trip) => {
    setEditingId(trip.id);
    setForm({
      name: trip.name,
      description: trip.description,
      start_date: trip.start_date || "",
      end_date: trip.end_date || "",
      travel_mode: trip.travel_mode || "",
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleDelete = async (tripId) => {
    if (!window.confirm("Are you sure you want to delete this trip?")) return;
    setError(null);
    try {
      await deleteTrip(tripId);
      if (editingId === tripId) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      loadTrips();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Manage Trips</h1>
        <Link
          to="/"
          className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300 transition-colors"
        >
          &larr; Back to Dashboard
        </Link>
      </div>

      {/* Error banner */}
      {error && (
        <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
          {error}
        </div>
      )}

      {/* Add / Edit form */}
      <form
        onSubmit={handleSubmit}
        className="mb-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          {editingId ? "Edit Trip" : "Add New Trip"}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Trip Name <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Summer in Greece"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Description
            </label>
            <input
              id="description"
              name="description"
              type="text"
              value={form.description}
              onChange={handleChange}
              placeholder="Optional description"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="start_date"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Start Date
            </label>
            <input
              id="start_date"
              name="start_date"
              type="date"
              value={form.start_date}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="end_date"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              End Date
            </label>
            <input
              id="end_date"
              name="end_date"
              type="date"
              value={form.end_date}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="travel_mode"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Travel Mode
            </label>
            <select
              id="travel_mode"
              name="travel_mode"
              value={form.travel_mode}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
            >
              <option value="">— Select —</option>
              <option value="car">🚗 Car</option>
              <option value="plane">✈️ Plane</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {saving
              ? "Saving…"
              : editingId
                ? "Update Trip"
                : "Add Trip"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="rounded-lg bg-gray-200 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300 transition-colors cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Trip list */}
      {loading ? (
        <p className="text-gray-500 text-center">Loading trips…</p>
      ) : trips.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center">
          <p className="text-gray-400 text-lg">
            No trips yet. Use the form above to add your first vacation!
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-left">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-sm font-semibold text-gray-700">
                  Trip Name
                </th>
                <th className="px-6 py-3 text-sm font-semibold text-gray-700">
                  Description
                </th>
                <th className="px-6 py-3 text-sm font-semibold text-gray-700">
                  Dates
                </th>
                <th className="px-6 py-3 text-sm font-semibold text-gray-700">
                  Travel
                </th>
                <th className="px-6 py-3 text-sm font-semibold text-gray-700 text-right">
                  Total Spent (EUR)
                </th>
                <th className="px-6 py-3 text-sm font-semibold text-gray-700 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {trips.map((trip) => (
                <tr
                  key={trip.id}
                  className={`hover:bg-gray-50 transition-colors ${
                    editingId === trip.id ? "bg-indigo-50" : ""
                  }`}
                >
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {trip.name}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {trip.description || "—"}
                  </td>
                  <td className="px-6 py-4 text-gray-600 text-sm">
                    {trip.start_date && trip.end_date
                      ? `${trip.start_date} → ${trip.end_date}`
                      : trip.start_date || trip.end_date || "—"}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {trip.travel_mode === "car"
                      ? "🚗 Car"
                      : trip.travel_mode === "plane"
                        ? "✈️ Plane"
                        : "—"}
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-indigo-600">
                    &euro;{trip.total_spent_eur.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleEdit(trip)}
                        className="rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-200 transition-colors cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(trip.id)}
                        className="rounded-lg bg-red-100 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-200 transition-colors cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
