import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import NavLinks from "../components/NavLinks";
import {
  fetchTrips,
  fetchExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  fetchAccounts,
  createAccount,
  updateAccount,
  deleteAccount,
  fetchCurrencies,
  convertCurrency,
} from "../services/api";

const CATEGORIES = [
  "Transport",
  "Food",
  "Accommodation",
  "Activities",
  "Shopping",
  "Misc",
];

const EMPTY_EXPENSE = {
  trip_id: "",
  date: "",
  description: "",
  category: "",
  original_amount: "",
  original_currency: "EUR",
};

const EMPTY_ACCOUNT = {
  trip_id: "",
  account_name: "",
  original_currency: "EUR",
  start_amount_original: "",
  end_amount_original: "",
  description: "",
};

export default function ExpensesPage() {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState("expense"); // "expense" | "account"
  const [trips, setTrips] = useState([]);
  const [filterTripId, setFilterTripId] = useState(searchParams.get("trip") || "");
  const [error, setError] = useState(null);

  // ── Type 1 state ──
  const [expenses, setExpenses] = useState([]);
  const [expForm, setExpForm] = useState(EMPTY_EXPENSE);
  const [expEditId, setExpEditId] = useState(null);
  const [expSaving, setExpSaving] = useState(false);
  const [expLoading, setExpLoading] = useState(true);

  // ── Currency state ──
  const [currencies, setCurrencies] = useState({});
  const [eurPreview, setEurPreview] = useState("");
  const [accStartEurPreview, setAccStartEurPreview] = useState("");
  const [accEndEurPreview, setAccEndEurPreview] = useState("");

  // ── Type 2 state ──
  const [accounts, setAccounts] = useState([]);
  const [accForm, setAccForm] = useState(EMPTY_ACCOUNT);
  const [accEditId, setAccEditId] = useState(null);
  const [accSaving, setAccSaving] = useState(false);
  const [accLoading, setAccLoading] = useState(true);

  // ── Load trips (once) ──
  useEffect(() => {
    fetchTrips().then(setTrips).catch(() => {});
    fetchCurrencies().then(setCurrencies).catch(() => {});
  }, []);

  // ── Load expenses ──
  const loadExpenses = () => {
    setExpLoading(true);
    fetchExpenses()
      .then(setExpenses)
      .catch((e) => setError(e.message))
      .finally(() => setExpLoading(false));
  };

  // ── Load accounts ──
  const loadAccounts = () => {
    setAccLoading(true);
    fetchAccounts()
      .then(setAccounts)
      .catch((e) => setError(e.message))
      .finally(() => setAccLoading(false));
  };

  useEffect(() => {
    loadExpenses();
    loadAccounts();
  }, []);

  // ── Helpers ──
  const tripName = (id) => trips.find((t) => t.id === id)?.name ?? "—";

  // ── Live EUR conversion preview ──
  useEffect(() => {
    const amt = parseFloat(expForm.original_amount);
    const cur = expForm.original_currency;
    if (!amt || amt <= 0 || !cur) {
      setEurPreview("");
      return;
    }
    if (cur === "EUR") {
      setEurPreview(amt.toFixed(2));
      return;
    }
    const timer = setTimeout(() => {
      convertCurrency(amt, cur)
        .then((data) => setEurPreview(data.eur_amount.toFixed(2)))
        .catch(() => setEurPreview("—"));
    }, 400);
    return () => clearTimeout(timer);
  }, [expForm.original_amount, expForm.original_currency]);

  // ── Live EUR preview for account start/end amounts ──
  useEffect(() => {
    const startAmt = parseFloat(accForm.start_amount_original);
    const endAmt = parseFloat(accForm.end_amount_original);
    const cur = accForm.original_currency;

    if (!cur) {
      setAccStartEurPreview("");
      setAccEndEurPreview("");
      return;
    }

    if (cur === "EUR") {
      setAccStartEurPreview(startAmt > 0 ? startAmt.toFixed(2) : "");
      setAccEndEurPreview(endAmt > 0 ? endAmt.toFixed(2) : "");
      return;
    }

    const hasStart = startAmt > 0;
    const hasEnd = endAmt > 0;
    if (!hasStart && !hasEnd) {
      setAccStartEurPreview("");
      setAccEndEurPreview("");
      return;
    }

    const timer = setTimeout(() => {
      const promises = [];
      if (hasStart) promises.push(convertCurrency(startAmt, cur));
      else promises.push(Promise.resolve(null));
      if (hasEnd) promises.push(convertCurrency(endAmt, cur));
      else promises.push(Promise.resolve(null));

      Promise.all(promises)
        .then(([startRes, endRes]) => {
          setAccStartEurPreview(startRes ? startRes.eur_amount.toFixed(2) : "");
          setAccEndEurPreview(endRes ? endRes.eur_amount.toFixed(2) : "");
        })
        .catch(() => {
          setAccStartEurPreview("—");
          setAccEndEurPreview("—");
        });
    }, 400);
    return () => clearTimeout(timer);
  }, [accForm.start_amount_original, accForm.end_amount_original, accForm.original_currency]);

  // ═══════════════════════════════════════════════════════════
  //  TYPE 1 — EXPENSES
  // ═══════════════════════════════════════════════════════════

  const handleExpChange = (e) =>
    setExpForm({ ...expForm, [e.target.name]: e.target.value });

  const handleExpSubmit = async (e) => {
    e.preventDefault();
    setExpSaving(true);
    setError(null);
    try {
      const payload = {
        ...expForm,
        trip_id: Number(expForm.trip_id),
        original_amount: Number(expForm.original_amount),
      };
      if (expEditId) {
        await updateExpense(expEditId, payload);
      } else {
        await createExpense(payload);
      }
      setExpForm(EMPTY_EXPENSE);
      setExpEditId(null);
      loadExpenses();
    } catch (err) {
      setError(err.message);
    } finally {
      setExpSaving(false);
    }
  };

  const handleExpEdit = (exp) => {
    setExpEditId(exp.id);
    setExpForm({
      trip_id: String(exp.trip_id),
      date: exp.date,
      description: exp.description,
      category: exp.category,
      original_amount: String(exp.original_amount),
      original_currency: exp.original_currency,
    });
  };

  const handleExpDelete = async (id) => {
    if (!window.confirm("Delete this expense?")) return;
    try {
      await deleteExpense(id);
      if (expEditId === id) {
        setExpEditId(null);
        setExpForm(EMPTY_EXPENSE);
      }
      loadExpenses();
    } catch (err) {
      setError(err.message);
    }
  };

  // ═══════════════════════════════════════════════════════════
  //  TYPE 2 — ACCOUNTS
  // ═══════════════════════════════════════════════════════════

  const handleAccChange = (e) =>
    setAccForm({ ...accForm, [e.target.name]: e.target.value });

  const handleAccSubmit = async (e) => {
    e.preventDefault();
    setAccSaving(true);
    setError(null);
    try {
      const payload = {
        ...accForm,
        trip_id: Number(accForm.trip_id),
        start_amount_original: Number(accForm.start_amount_original),
        end_amount_original: Number(accForm.end_amount_original),
      };
      if (accEditId) {
        await updateAccount(accEditId, payload);
      } else {
        await createAccount(payload);
      }
      setAccForm(EMPTY_ACCOUNT);
      setAccEditId(null);
      loadAccounts();
    } catch (err) {
      setError(err.message);
    } finally {
      setAccSaving(false);
    }
  };

  const handleAccEdit = (acc) => {
    setAccEditId(acc.id);
    setAccForm({
      trip_id: String(acc.trip_id),
      account_name: acc.account_name,
      original_currency: acc.original_currency,
      start_amount_original: String(acc.start_amount_original),
      end_amount_original: String(acc.end_amount_original),
      description: acc.description,
    });
  };

  const handleAccDelete = async (id) => {
    if (!window.confirm("Delete this account record?")) return;
    try {
      await deleteAccount(id);
      if (accEditId === id) {
        setAccEditId(null);
        setAccForm(EMPTY_ACCOUNT);
      }
      loadAccounts();
    } catch (err) {
      setError(err.message);
    }
  };

  // ═══════════════════════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════════════════════

  const inputCls =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none";

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          Manage Expense Lines
        </h1>
        <NavLinks />
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
          {error}
        </div>
      )}

      {/* Tab bar */}
      <div className="flex gap-2 mb-8">
        <button
          onClick={() => setTab("expense")}
          className={`rounded-lg px-5 py-2 text-sm font-medium transition-colors cursor-pointer ${
            tab === "expense"
              ? "bg-indigo-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          Expenses
        </button>
        <button
          onClick={() => setTab("account")}
          className={`rounded-lg px-5 py-2 text-sm font-medium transition-colors cursor-pointer ${
            tab === "account"
              ? "bg-indigo-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          Track Cards and Cash
        </button>
      </div>

      {/* Trip filter */}
      <div className="mb-6">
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

      {/* ════════════ TYPE 1 — EXPENSES TAB ════════════ */}
      {tab === "expense" && (
        <>
          <form
            onSubmit={handleExpSubmit}
            className="mb-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              {expEditId ? "Edit Expense" : "Add New Expense"}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Trip dropdown */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Trip <span className="text-red-500">*</span>
                </label>
                <select
                  name="trip_id"
                  required
                  value={expForm.trip_id}
                  onChange={handleExpChange}
                  className={inputCls}
                >
                  <option value="">— Select trip —</option>
                  {trips.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  name="date"
                  type="date"
                  required
                  value={expForm.date}
                  onChange={handleExpChange}
                  className={inputCls}
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  name="category"
                  required
                  value={expForm.category}
                  onChange={handleExpChange}
                  className={inputCls}
                >
                  <option value="">— Select —</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount <span className="text-red-500">*</span>
                </label>
                <input
                  name="original_amount"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={expForm.original_amount}
                  onChange={handleExpChange}
                  placeholder="0.00"
                  className={inputCls}
                />
              </div>

              {/* Currency */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Currency
                </label>
                <select
                  name="original_currency"
                  value={expForm.original_currency}
                  onChange={handleExpChange}
                  className={inputCls}
                >
                  {Object.entries(currencies)
                    .sort(([a], [b]) => {
                      if (a === "EUR") return -1;
                      if (b === "EUR") return 1;
                      return a.localeCompare(b);
                    })
                    .map(([code, name]) => (
                      <option key={code} value={code}>
                        {code} — {name}
                      </option>
                    ))}
                </select>
              </div>

              {/* EUR equivalent preview */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  EUR Amount
                </label>
                <input
                  type="text"
                  readOnly
                  value={eurPreview ? `€${eurPreview}` : ""}
                  placeholder="Auto-calculated"
                  className={`${inputCls} bg-gray-100 cursor-default`}
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <input
                  name="description"
                  type="text"
                  value={expForm.description}
                  onChange={handleExpChange}
                  placeholder="Optional"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="mt-4 flex gap-3">
              <button
                type="submit"
                disabled={expSaving}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {expSaving
                  ? "Saving…"
                  : expEditId
                    ? "Update Expense"
                    : "Add Expense"}
              </button>
              {expEditId && (
                <button
                  type="button"
                  onClick={() => {
                    setExpEditId(null);
                    setExpForm(EMPTY_EXPENSE);
                  }}
                  className="rounded-lg bg-gray-200 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Expense table */}
          {expLoading ? (
            <p className="text-gray-500 text-center">Loading…</p>
          ) : expenses.filter((e) => !filterTripId || e.trip_id === Number(filterTripId)).length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center">
              <p className="text-gray-400 text-lg">No expenses yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
              <table className="w-full text-left">
                <thead className="border-b border-gray-200 bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700">Trip</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700">Date</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700">Category</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700">Description</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">Amount</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">EUR Equiv.</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">Rate</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {expenses.filter((e) => !filterTripId || e.trip_id === Number(filterTripId)).map((exp) => (
                    <tr
                      key={exp.id}
                      className={`hover:bg-gray-50 transition-colors ${
                        expEditId === exp.id ? "bg-indigo-50" : ""
                      }`}
                    >
                      <td className="px-4 py-3 text-gray-900">{tripName(exp.trip_id)}</td>
                      <td className="px-4 py-3 text-gray-600">{exp.date}</td>
                      <td className="px-4 py-3 text-gray-600">{exp.category}</td>
                      <td className="px-4 py-3 text-gray-600">{exp.description || "—"}</td>
                      <td className="px-4 py-3 text-right text-gray-900">
                        {exp.original_amount.toFixed(2)} {exp.original_currency}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-indigo-600">
                        &euro;{exp.euro_equivalent.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-500">{exp.exchange_rate}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleExpEdit(exp)}
                            className="rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-200 transition-colors cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleExpDelete(exp.id)}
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
        </>
      )}

      {/* ════════════ TYPE 2 — ACCOUNTS TAB ════════════ */}
      {tab === "account" && (
        <>
          <form
            onSubmit={handleAccSubmit}
            className="mb-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              {accEditId ? "Edit Account" : "Add New Card or Cash"}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Trip dropdown */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Trip <span className="text-red-500">*</span>
                </label>
                <select
                  name="trip_id"
                  required
                  value={accForm.trip_id}
                  onChange={handleAccChange}
                  className={inputCls}
                >
                  <option value="">— Select trip —</option>
                  {trips.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Account name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Account Name <span className="text-red-500">*</span>
                </label>
                <input
                  name="account_name"
                  type="text"
                  required
                  value={accForm.account_name}
                  onChange={handleAccChange}
                  placeholder="e.g. Visa Card, Cash"
                  className={inputCls}
                />
              </div>

              {/* Currency dropdown */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Currency
                </label>
                <select
                  name="original_currency"
                  value={accForm.original_currency}
                  onChange={handleAccChange}
                  className={inputCls}
                >
                  {Object.entries(currencies)
                    .sort(([a], [b]) => {
                      if (a === "EUR") return -1;
                      if (b === "EUR") return 1;
                      return a.localeCompare(b);
                    })
                    .map(([code, name]) => (
                      <option key={code} value={code}>
                        {code} — {name}
                      </option>
                    ))}
                </select>
              </div>

              {/* Start amount (original) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Amount ({accForm.original_currency || "EUR"}) <span className="text-red-500">*</span>
                </label>
                <input
                  name="start_amount_original"
                  type="number"
                  step="0.01"
                  required
                  value={accForm.start_amount_original}
                  onChange={handleAccChange}
                  placeholder="0.00"
                  className={inputCls}
                />
              </div>

              {/* Start amount EUR preview */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Amount (EUR)
                </label>
                <input
                  type="text"
                  readOnly
                  value={accStartEurPreview ? `€${accStartEurPreview}` : ""}
                  placeholder="Auto-calculated"
                  className={`${inputCls} bg-gray-100 cursor-default`}
                />
              </div>

              {/* End amount (original) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Amount ({accForm.original_currency || "EUR"}) <span className="text-red-500">*</span>
                </label>
                <input
                  name="end_amount_original"
                  type="number"
                  step="0.01"
                  required
                  value={accForm.end_amount_original}
                  onChange={handleAccChange}
                  placeholder="0.00"
                  className={inputCls}
                />
              </div>

              {/* End amount EUR preview */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Amount (EUR)
                </label>
                <input
                  type="text"
                  readOnly
                  value={accEndEurPreview ? `€${accEndEurPreview}` : ""}
                  placeholder="Auto-calculated"
                  className={`${inputCls} bg-gray-100 cursor-default`}
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <input
                  name="description"
                  type="text"
                  value={accForm.description}
                  onChange={handleAccChange}
                  placeholder="Optional"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="mt-4 flex gap-3">
              <button
                type="submit"
                disabled={accSaving}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {accSaving
                  ? "Saving…"
                  : accEditId
                    ? "Modify"
                    : "Add"}
              </button>
              {accEditId && (
                <button
                  type="button"
                  onClick={() => {
                    setAccEditId(null);
                    setAccForm(EMPTY_ACCOUNT);
                  }}
                  className="rounded-lg bg-gray-200 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Account table */}
          {accLoading ? (
            <p className="text-gray-500 text-center">Loading…</p>
          ) : accounts.filter((a) => !filterTripId || a.trip_id === Number(filterTripId)).length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center">
              <p className="text-gray-400 text-lg">No account records yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
              <table className="w-full text-left">
                <thead className="border-b border-gray-200 bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700">Trip</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700">Account Name</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700">Description</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">Currency</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">Start (Orig.)</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">Start (EUR)</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">End (Orig.)</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">End (EUR)</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">Difference (EUR)</th>
                    <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {accounts.filter((a) => !filterTripId || a.trip_id === Number(filterTripId)).map((acc) => {
                    const diff = acc.end_amount_euro - acc.start_amount_euro;
                    return (
                      <tr
                        key={acc.id}
                        className={`hover:bg-gray-50 transition-colors ${
                          accEditId === acc.id ? "bg-indigo-50" : ""
                        }`}
                      >
                        <td className="px-4 py-3 text-gray-900">{tripName(acc.trip_id)}</td>
                        <td className="px-4 py-3 text-gray-900">{acc.account_name}</td>
                        <td className="px-4 py-3 text-gray-600">{acc.description || "—"}</td>
                        <td className="px-4 py-3 text-right text-gray-600">{acc.original_currency}</td>
                        <td className="px-4 py-3 text-right text-gray-900">
                          {acc.start_amount_original.toFixed(2)} {acc.original_currency}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-indigo-600">
                          &euro;{acc.start_amount_euro.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-900">
                          {acc.end_amount_original.toFixed(2)} {acc.original_currency}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-indigo-600">
                          &euro;{acc.end_amount_euro.toFixed(2)}
                        </td>
                        <td
                          className={`px-4 py-3 text-right font-semibold ${
                            diff < 0 ? "text-red-600" : "text-green-600"
                          }`}
                        >
                          {diff >= 0 ? "+" : ""}
                          &euro;{diff.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleAccEdit(acc)}
                              className="rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-200 transition-colors cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleAccDelete(acc.id)}
                              className="rounded-lg bg-red-100 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-200 transition-colors cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
