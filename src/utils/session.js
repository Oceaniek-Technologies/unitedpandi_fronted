import axios from "axios"
import API_URL from "../content.js"

export function readTokenPayload(token) {
  try {
    const part = token.split(".")[1]
    if (!part) return null
    const json = atob(part.replace(/-/g, "+").replace(/_/g, "/"))
    return JSON.parse(json)
  } catch {
    return null
  }
}

export function isTokenExpired(token, skewMs = 15000) {
  if (!token) return true
  const payload = readTokenPayload(token)
  if (!payload?.exp) return true
  return Date.now() >= payload.exp * 1000 - skewMs
}

export function clearAuthStorage() {
  localStorage.removeItem("token")
  localStorage.removeItem("refreshToken")
  localStorage.removeItem("user")
}

export function redirectToLogin() {
  clearAuthStorage()
  if (window.location.pathname !== "/login") {
    window.location.assign("/login?reason=expired")
  }
}

let refreshPromise = null

export async function refreshAccessToken() {
  const refreshToken = localStorage.getItem("refreshToken")
  if (!refreshToken || isTokenExpired(refreshToken)) return false

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_URL}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        })
        if (!res.ok) return false
        const data = await res.json()
        if (!data.token) return false
        localStorage.setItem("token", data.token)
        if (data.refreshToken) localStorage.setItem("refreshToken", data.refreshToken)
        return true
      } catch {
        return false
      } finally {
        refreshPromise = null
      }
    })()
  }

  return refreshPromise
}

/** True when the saved login can still call the API. Renews it when the short token is expired. */
export async function ensureAccessToken() {
  const token = localStorage.getItem("token")
  if (token && !isTokenExpired(token)) return true
  return refreshAccessToken()
}

export async function authFetch(url, options = {}) {
  const send = () => {
    const headers = new Headers(options.headers || {})
    const token = localStorage.getItem("token")
    if (token) headers.set("Authorization", `Bearer ${token}`)
    // Avoid HTTP 304 with an empty body — that crashes dashboard JSON parsing.
    if (!headers.has("Cache-Control")) headers.set("Cache-Control", "no-cache")
    if (!headers.has("Pragma")) headers.set("Pragma", "no-cache")
    return fetch(url, { cache: "no-store", ...options, headers })
  }

  let response = await send()
  if (response.status !== 401) return response

  const renewed = await refreshAccessToken()
  if (!renewed) {
    redirectToLogin()
    return response
  }

  response = await send()
  if (response.status === 401) redirectToLogin()
  return response
}

axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const url = original?.url || ""
    const isAuthCall = url.includes("/auth/login") || url.includes("/auth/refresh")

    if (error.response?.status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true
      const renewed = await refreshAccessToken()
      if (renewed) {
        original.headers = {
          ...original.headers,
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        }
        return axios(original)
      }
      redirectToLogin()
    }

    return Promise.reject(error)
  },
)
