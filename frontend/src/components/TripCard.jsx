import { useNavigate } from "react-router-dom";

export default function TripCard({ id, name, totalSpentEur, startDate, endDate, travelMode }) {
  const navigate = useNavigate();
  const modeLabel =
    travelMode === "car" ? "🚗 Car" : travelMode === "plane" ? "✈️ Plane" : null;

  return (
    <div
      onClick={() => navigate(`/expenses?trip=${id}`)}
      className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
    >
      <h2 className="text-xl font-semibold text-gray-800">{name}</h2>

      {(startDate || endDate) && (
        <p className="mt-1 text-sm text-gray-500">
          {startDate && endDate
            ? `${startDate} → ${endDate}`
            : startDate || endDate}
        </p>
      )}

      {modeLabel && (
        <span className="mt-2 inline-block rounded-full bg-gray-100 px-3 py-0.5 text-xs font-medium text-gray-600">
          {modeLabel}
        </span>
      )}

      <p className="mt-3 text-2xl font-bold text-indigo-600">
        &euro;{totalSpentEur.toFixed(2)}
      </p>
      <p className="mt-1 text-sm text-gray-500">Total spent</p>
    </div>
  );
}
