const BASE_URL = "http://localhost:8000";

// ── Currencies ─────────────────────────────────────────────

export async function fetchCurrencies() {
  const response = await fetch(`${BASE_URL}/currencies`);
  if (!response.ok) throw new Error("Failed to fetch currencies");
  return response.json();
}

export async function convertCurrency(amount, currency) {
  const response = await fetch(
    `${BASE_URL}/convert?amount=${amount}&currency=${currency}`
  );
  if (!response.ok) throw new Error("Failed to convert currency");
  return response.json();
}

export async function fetchTrips() {
  const response = await fetch(`${BASE_URL}/trips/`);
  if (!response.ok) {
    throw new Error(`Failed to fetch trips: ${response.statusText}`);
  }
  return response.json();
}

export async function createTrip(data) {
  const response = await fetch(`${BASE_URL}/trips/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error(`Failed to create trip: ${response.statusText}`);
  }
  return response.json();
}

export async function updateTrip(tripId, data) {
  const response = await fetch(`${BASE_URL}/trips/${tripId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error(`Failed to update trip: ${response.statusText}`);
  }
  return response.json();
}

export async function deleteTrip(tripId) {
  const response = await fetch(`${BASE_URL}/trips/${tripId}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(`Failed to delete trip: ${response.statusText}`);
  }
}

// ── Expenses (Type 1) ──────────────────────────────────────

export async function fetchExpenses(tripId) {
  const url = tripId
    ? `${BASE_URL}/expenses/?trip_id=${tripId}`
    : `${BASE_URL}/expenses/`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch expenses: ${response.statusText}`);
  }
  return response.json();
}

export async function createExpense(data) {
  const response = await fetch(`${BASE_URL}/expenses/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error(`Failed to create expense: ${response.statusText}`);
  }
  return response.json();
}

export async function updateExpense(expenseId, data) {
  const response = await fetch(`${BASE_URL}/expenses/${expenseId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error(`Failed to update expense: ${response.statusText}`);
  }
  return response.json();
}

export async function deleteExpense(expenseId) {
  const response = await fetch(`${BASE_URL}/expenses/${expenseId}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(`Failed to delete expense: ${response.statusText}`);
  }
}

// ── Accounts (Type 2) ──────────────────────────────────────

export async function fetchAccounts(tripId) {
  const url = tripId
    ? `${BASE_URL}/accounts/?trip_id=${tripId}`
    : `${BASE_URL}/accounts/`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch accounts: ${response.statusText}`);
  }
  return response.json();
}

export async function createAccount(data) {
  const response = await fetch(`${BASE_URL}/accounts/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error(`Failed to create account: ${response.statusText}`);
  }
  return response.json();
}

export async function updateAccount(accountId, data) {
  const response = await fetch(`${BASE_URL}/accounts/${accountId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error(`Failed to update account: ${response.statusText}`);
  }
  return response.json();
}

export async function deleteAccount(accountId) {
  const response = await fetch(`${BASE_URL}/accounts/${accountId}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(`Failed to delete account: ${response.statusText}`);
  }
}
