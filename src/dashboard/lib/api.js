import API_URL from "../../content.js"
import { authFetch } from "../../utils/session.js"

/**
 * All dashboard network calls. They go through authFetch, which:
 *  - sends the saved admin token,
 *  - renews it with the refresh token when it has expired,
 *  - sends the admin back to the login page if the session cannot be renewed.
 */

export async function request(path, options = {}) {
  const response = await authFetch(`${API_URL}${path}`, options)
  let body = null
  try {
    body = await response.json()
  } catch {
    body = null
  }

  if (!response.ok) {
    const error = new Error(body?.message || `Request failed (${response.status})`)
    error.status = response.status
    throw error
  }
  if (body == null || typeof body !== "object") {
    throw new Error("Empty response from server. Please refresh and try again.")
  }
  return body
}

export function listContacts(signal) {
  return request("/admin/contacts", { signal })
}
