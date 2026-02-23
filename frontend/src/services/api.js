const BASE_URL = "http://localhost:8000";

// ── Auth helpers ───────────────────────────────────────────

function getToken() {
  return localStorage.getItem("token");
}

function authHeaders() {
  const token = getToken();
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

function authHeadersNoBody() {
  const token = getToken();
  const headers = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

// ── Auth endpoints ─────────────────────────────────────────

export async function loginUser(username, password) {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail || "Login failed");
  }
  return response.json();
}

export async function getMe(token) {
  const response = await fetch(`${BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error("Not authenticated");
  return response.json();
}

// ── Users ──────────────────────────────────────────────────

export async function fetchUsers() {
  const response = await fetch(`${BASE_URL}/users/`, {
    headers: authHeadersNoBody(),
  });
  if (!response.ok) throw new Error("Failed to fetch users");
  return response.json();
}

export async function createUser(username, password) {
  const response = await fetch(`${BASE_URL}/users/`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ username, password }),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail || "Failed to create user");
  }
  return response.json();
}

export async function deleteUser(userId) {
  const response = await fetch(`${BASE_URL}/users/${userId}`, {
    method: "DELETE",
    headers: authHeadersNoBody(),
  });
  if (!response.ok) throw new Error("Failed to delete user");
}

export async function resetUserPassword(userId, password) {
  const response = await fetch(`${BASE_URL}/users/${userId}/reset-password`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify({ password }),
  });
  if (!response.ok) throw new Error("Failed to reset password");
  return response.json();
}

// ── Currencies ─────────────────────────────────────────────

export async function fetchCurrencies() {
  const response = await fetch(`${BASE_URL}/currencies`, {
    headers: authHeadersNoBody(),
  });
  if (!response.ok) throw new Error("Failed to fetch currencies");
  return response.json();
}

export async function convertCurrency(amount, currency) {
  const response = await fetch(
    `${BASE_URL}/convert?amount=${amount}&currency=${currency}`,
    { headers: authHeadersNoBody() }
  );
  if (!response.ok) throw new Error("Failed to convert currency");
  return response.json();
}

export async function fetchTrips() {
  const response = await fetch(`${BASE_URL}/trips/`, {
    headers: authHeadersNoBody(),
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch trips: ${response.statusText}`);
  }
  return response.json();
}

export async function createTrip(data) {
  const response = await fetch(`${BASE_URL}/trips/`, {
    method: "POST",
    headers: authHeaders(),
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
    headers: authHeaders(),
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
    headers: authHeadersNoBody(),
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
  const response = await fetch(url, {
    headers: authHeadersNoBody(),
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch expenses: ${response.statusText}`);
  }
  return response.json();
}

export async function createExpense(data) {
  const response = await fetch(`${BASE_URL}/expenses/`, {
    method: "POST",
    headers: authHeaders(),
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
    headers: authHeaders(),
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
    headers: authHeadersNoBody(),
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
  const response = await fetch(url, {
    headers: authHeadersNoBody(),
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch accounts: ${response.statusText}`);
  }
  return response.json();
}

export async function createAccount(data) {
  const response = await fetch(`${BASE_URL}/accounts/`, {
    method: "POST",
    headers: authHeaders(),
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
    headers: authHeaders(),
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
    headers: authHeadersNoBody(),
  });
  if (!response.ok) {
    throw new Error(`Failed to delete account: ${response.statusText}`);
  }
}
