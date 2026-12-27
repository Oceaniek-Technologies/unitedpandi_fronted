import API_URL from "../content.js"

// Uploaded files are served by the API server (not by the website host).
// The API stores a relative path such as "/uploads/file-123.pdf", so we add the API origin in front.
const API_ORIGIN = API_URL.replace(/\/api\/?$/, "")

export function fileHref(fileUrl) {
  if (!fileUrl) return ""
  if (/^https?:\/\//i.test(fileUrl)) return fileUrl
  return `${API_ORIGIN}${fileUrl.startsWith("/") ? "" : "/"}${fileUrl}`
}
