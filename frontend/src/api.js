/**
 * Thin wrapper around fetch() for talking to the backend REST API.
 *
 * Every function returns a promise that resolves with parsed JSON, or
 * throws an Error with a readable message so the UI can show it.
 */
const BASE_URL = "/api/tasks";

// Shared helper: makes a request and turns non-2xx responses into errors.
async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    // Network failure (e.g. backend not running).
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  if (!res.ok) {
    // Try to read the error message the API sent back.
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Request failed (${res.status})`);
  }

  // 204 No Content (delete) has no body to parse.
  if (res.status === 204) return null;
  return res.json();
}

export function getTasks() {
  return request(BASE_URL);
}

export function createTask(task) {
  return request(BASE_URL, {
    method: "POST",
    body: JSON.stringify(task),
  });
}

export function updateTask(id, updates) {
  return request(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: JSON.stringify(updates),
  });
}

export function deleteTask(id) {
  return request(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}

// Persist a new drag-and-drop order. `ids` is the full list of task ids
// in their desired top-to-bottom order.
export function reorderTasks(ids) {
  return request(`${BASE_URL}/reorder`, {
    method: "PUT",
    body: JSON.stringify({ ids }),
  });
}
