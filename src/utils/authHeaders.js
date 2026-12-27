/** Bearer token for admin-only create/update/delete requests */
export function getAuthHeaders(extra = {}) {
  const token = localStorage.getItem("token")
  return {
    ...extra,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

export function getAuthToken() {
  return localStorage.getItem("token")
}
