import { format, formatDistanceToNow } from "date-fns"

const DAY_MS = 24 * 60 * 60 * 1000
export const EXPIRING_SOON_DAYS = 30

const startOfUtcToday = () => {
  const d = new Date()
  d.setUTCHours(0, 0, 0, 0)
  return d.getTime()
}

/**
 * Same rule as the API (backend/controllers/admin.Controller.js):
 *  expired  = before today (UTC)
 *  soon     = today up to 30 days from today
 *  valid    = later than that
 *  none     = no expiry date saved
 */
export function expiryInfo(value) {
  if (!value) return { state: "none", days: null }
  const time = new Date(value).getTime()
  if (Number.isNaN(time)) return { state: "none", days: null }
  const days = Math.floor((time - startOfUtcToday()) / DAY_MS)
  if (days < 0) return { state: "expired", days }
  if (days <= EXPIRING_SOON_DAYS) return { state: "soon", days }
  return { state: "valid", days }
}

export function formatDate(value) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return format(date, "dd MMM yyyy")
}

export function timeAgo(value) {
  if (!value) return ""
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  return formatDistanceToNow(date, { addSuffix: true })
}

// Value for <input type="date"> (yyyy-MM-dd, local calendar day).
export function toInputDate(value) {
  if (!value) return ""
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  return format(date, "yyyy-MM-dd")
}

// Midday local time keeps the same calendar day when read in other time zones.
export function fromInputDate(value) {
  if (!value) return null
  const date = new Date(`${value}T12:00:00`)
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString()
}

export function plural(count, one, many) {
  return `${count.toLocaleString()} ${count === 1 ? one : many}`
}

// For calendar days stored as midnight UTC: shows the same day in every time zone.
export function formatDay(value) {
  if (!value) return "—"
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number)
  return formatDate(new Date(year, month - 1, day))
}

export function formatDateTime(value) {
  if (!value) return "—"
  return format(new Date(value), "dd MMM yyyy, HH:mm")
}
