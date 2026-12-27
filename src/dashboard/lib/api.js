import API_URL from "../../content.js"
import { authFetch } from "../../utils/session.js"
import { DOCUMENT_TYPE_BY_KEY } from "./documentTypes.js"
import { fromInputDate } from "./format.js"

/**
 * All dashboard network calls. They go through authFetch, which:
 *  - sends the saved admin token,
 *  - renews it with the refresh token when it has expired,
 *  - sends the admin back to the login page if the session cannot be renewed.
 */

async function request(path, options = {}) {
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

export async function getDashboard(signal) {
  const body = await request("/admin/dashboard", { signal })
  if (!body?.data) {
    throw new Error("Dashboard data was missing. Please refresh and try again.")
  }
  return body.data
}

export function listContacts(signal) {
  return request("/admin/contacts", { signal })
}

export function listRecords(params, signal) {
  const query = new URLSearchParams()
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") query.set(key, String(value))
  })
  return request(`/admin/records?${query.toString()}`, { signal })
}

function buildPayload(type, values, file) {
  if (type.submitAs === "json") {
    const body = {}
    type.fields.forEach((field) => {
      const value = values[field.name]
      body[field.name] = field.type === "date" ? fromInputDate(value) : (value ?? "").toString().trim()
    })
    return { body: JSON.stringify(body), headers: { "Content-Type": "application/json" } }
  }

  // Multipart: do not set Content-Type, the browser adds the boundary.
  const form = new FormData()
  type.fields.forEach((field) => {
    const value = values[field.name]
    if (field.type === "date") form.append(field.name, fromInputDate(value) || "")
    else form.append(field.name, (value ?? "").toString().trim())
  })
  if (file) form.append("file", file)
  return { body: form, headers: {} }
}

export async function saveRecord(typeKey, { id, values, file }) {
  const type = DOCUMENT_TYPE_BY_KEY[typeKey]
  if (!type) throw new Error("Unknown document type")

  const payload = buildPayload(type, values, file)
  const body = await request(id ? `/${typeKey}/${id}` : `/${typeKey}`, {
    method: id ? "PUT" : "POST",
    ...payload,
  })
  return body?.data || body
}

export function deleteRecord(typeKey, id) {
  return request(`/${typeKey}/${id}`, { method: "DELETE" })
}
