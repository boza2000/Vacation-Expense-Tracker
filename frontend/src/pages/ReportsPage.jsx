import { useEffect, useState } from "react";
import NavLinks from "../components/NavLinks";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { fetchTrips, fetchExpenses, fetchAccounts } from "../services/api";

const COLORS = [
  "#6366f1", // indigo
  "#f59e0b", // amber
  "#10b981", // emerald
  "#ef4444", // red
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#14b8a6", // teal
  "#f97316", // orange
  "#64748b", // slate
];

export default function ReportsPage() {
  const [trips, setTrips] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [filterTripId, setFilterTripId] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchTrips(), fetchExpenses(), fetchAccounts()])
      .then(([t, e, a]) => {
        setTrips(t);
        setExpenses(e);
        setAccounts(a);
      })
      .finally(() => setLoading(false));
  }, []);

  // ── Helpers ──
  const tripName = (id) => trips.find((t) => t.id === id)?.name ?? "—";

  // ── Filtered data ──
  const filteredExpenses = filterTripId
    ? expenses.filter((e) => e.trip_id === Number(filterTripId))
    : expenses;

  const filteredAccounts = filterTripId
    ? accounts.filter((a) => a.trip_id === Number(filterTripId))
    : accounts;

  // ═══════════════════════════════════════════════════════════
  //  REPORT 1 — Expenses by Category (Type 1)
  // ═══════════════════════════════════════════════════════════

  const categoryMap = {};
  filteredExpenses.forEach((exp) => {
    const cat = exp.category || "Uncategorised";
    categoryMap[cat] = (categoryMap[cat] || 0) + exp.euro_equivalent;
  });

  // Include Type 2 total as "Cards and Cash" category
  const cardsAndCashTotal = filteredAccounts.reduce(
    (sum, acc) => sum + Math.abs(acc.start_amount_euro - acc.end_amount_euro),
    0
  );
  if (cardsAndCashTotal > 0) {
    categoryMap["Cards and Cash"] =
      (categoryMap["Cards and Cash"] || 0) + cardsAndCashTotal;
  }

  const categoryTotal = Object.values(categoryMap).reduce((s, v) => s + v, 0);
  const categoryData = Object.entries(categoryMap)
    .map(([name, value]) => ({
      name,
      value: Math.round(value * 100) / 100,
      pct: categoryTotal > 0 ? ((value / categoryTotal) * 100).toFixed(1) : "0.0",
    }))
    .sort((a, b) => b.value - a.value);

  // ═══════════════════════════════════════════════════════════
  //  REPORT 2 — Cards & Cash breakdown (Type 2)
  // ═══════════════════════════════════════════════════════════

  const accountMap = {};
  filteredAccounts.forEach((acc) => {
    const key = acc.account_name || "Unknown";
    const spent = Math.abs(acc.start_amount_euro - acc.end_amount_euro);
    accountMap[key] = (accountMap[key] || 0) + spent;
  });

  const accountTotal = Object.values(accountMap).reduce((s, v) => s + v, 0);
  const accountData = Object.entries(accountMap)
    .map(([name, value]) => ({
      name,
      value: Math.round(value * 100) / 100,
      pct: accountTotal > 0 ? ((value / accountTotal) * 100).toFixed(1) : "0.0",
    }))
    .sort((a, b) => b.value - a.value);

  // ═══════════════════════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════════════════════

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500 text-lg">Loading reports…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
        <NavLinks />
      </div>

      {/* Trip filter */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Filter by Trip
        </label>
        <select
          value={filterTripId}
          onChange={(e) => setFilterTripId(e.target.value)}
          className="w-full max-w-xs rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
        >
          <option value="">All Trips</option>
          {trips.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {/* ════════════ REPORT 1 — Expenses by Category ════════════ */}
      <section className="mb-12">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Expenses by Category
        </h2>

        {categoryData.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center">
            <p className="text-gray-400 text-lg">
              No expense data for the selected filter.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Pie chart */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={120}
                    label={({ name, pct }) => `${name} ${pct}%`}
                  >
                    {categoryData.map((_, i) => (
                      <Cell
                        key={`cat-${i}`}
                        fill={COLORS[i % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => `€${val.toFixed(2)}`}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
              <table className="w-full text-left">
                <thead className="border-b border-gray-200 bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                      Category
                    </th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">
                      Amount (EUR)
                    </th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">
                      %
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {categoryData.map((row, i) => (
                    <tr key={row.name} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-900 flex items-center gap-2">
                        <span
                          className="inline-block h-3 w-3 rounded-full"
                          style={{
                            backgroundColor: COLORS[i % COLORS.length],
                          }}
                        />
                        {row.name}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-indigo-600">
                        &euro;{row.value.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-600">
                        {row.pct}%
                      </td>
                    </tr>
                  ))}
                  {/* Total row */}
                  <tr className="bg-gray-50 font-semibold">
                    <td className="px-4 py-3 text-gray-900">Total</td>
                    <td className="px-4 py-3 text-right text-indigo-700">
                      &euro;{categoryTotal.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-700">
                      100%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* ════════════ REPORT 2 — Cards & Cash Breakdown ════════════ */}
      <section>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Cards &amp; Cash Breakdown
        </h2>

        {accountData.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center">
            <p className="text-gray-400 text-lg">
              No card/cash data for the selected filter.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Pie chart */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={accountData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={120}
                    label={({ name, pct }) => `${name} ${pct}%`}
                  >
                    {accountData.map((_, i) => (
                      <Cell
                        key={`acc-${i}`}
                        fill={COLORS[i % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => `€${val.toFixed(2)}`}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
              <table className="w-full text-left">
                <thead className="border-b border-gray-200 bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                      Card / Cash
                    </th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">
                      Amount (EUR)
                    </th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">
                      %
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {accountData.map((row, i) => (
                    <tr key={row.name} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-900 flex items-center gap-2">
                        <span
                          className="inline-block h-3 w-3 rounded-full"
                          style={{
                            backgroundColor: COLORS[i % COLORS.length],
                          }}
                        />
                        {row.name}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-indigo-600">
                        &euro;{row.value.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-600">
                        {row.pct}%
                      </td>
                    </tr>
                  ))}
                  {/* Total row */}
                  <tr className="bg-gray-50 font-semibold">
                    <td className="px-4 py-3 text-gray-900">Total</td>
                    <td className="px-4 py-3 text-right text-indigo-700">
                      &euro;{accountTotal.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-700">
                      100%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* ════════════ REPORT 3 — All Expense Lines ════════════ */}
      <section className="mt-12">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          All Expense Lines
        </h2>

        {(() => {
          // Merge Type 1 expenses and Type 2 account diffs into one list
          const allLines = [
            ...filteredExpenses.map((exp) => ({
              type: "Expense",
              trip: tripName(exp.trip_id),
              date: exp.date,
              description: exp.description || "—",
              originalAmount: `${exp.original_amount.toFixed(2)} ${exp.original_currency}`,
              eurAmount: exp.euro_equivalent,
              createdBy: exp.created_by || "—",
            })),
            ...filteredAccounts.map((acc) => ({
              type: "Card / Cash",
              trip: tripName(acc.trip_id),
              date: "—",
              description: acc.account_name + (acc.description ? ` — ${acc.description}` : ""),
              originalAmount: `${Math.abs(acc.start_amount_original - acc.end_amount_original).toFixed(2)} ${acc.original_currency}`,
              eurAmount: Math.abs(acc.start_amount_euro - acc.end_amount_euro),
              createdBy: acc.created_by || "—",
            })),
          ].sort((a, b) => {
            if (a.date === "—" && b.date === "—") return 0;
            if (a.date === "—") return 1;
            if (b.date === "—") return -1;
            return a.date.localeCompare(b.date);
          });

          const grandTotal = allLines.reduce((s, l) => s + l.eurAmount, 0);

          if (allLines.length === 0) {
            return (
              <div className="rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center">
                <p className="text-gray-400 text-lg">
                  No expense lines for the selected filter.
                </p>
              </div>
            );
          }

          return (
            <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
              <table className="w-full text-left">
                <thead className="border-b border-gray-200 bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700">Type</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700">Trip</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700">Date</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700">Description</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">Original Amount</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">EUR Amount</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700">Created By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {allLines.map((line, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-600">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                            line.type === "Expense"
                              ? "bg-indigo-100 text-indigo-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {line.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-900">{line.trip}</td>
                      <td className="px-4 py-3 text-gray-600">{line.date}</td>
                      <td className="px-4 py-3 text-gray-600">{line.description}</td>
                      <td className="px-4 py-3 text-right text-gray-900">{line.originalAmount}</td>
                      <td className="px-4 py-3 text-right font-semibold text-indigo-600">
                        &euro;{line.eurAmount.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{line.createdBy}</td>
                    </tr>
                  ))}
                  {/* Grand total */}
                  <tr className="bg-gray-50 font-semibold">
                    <td className="px-4 py-3 text-gray-900" colSpan={6}>
                      Grand Total
                    </td>
                    <td className="px-4 py-3 text-right text-indigo-700">
                      &euro;{grandTotal.toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          );
        })()}
      </section>
    </div>
  );
}
