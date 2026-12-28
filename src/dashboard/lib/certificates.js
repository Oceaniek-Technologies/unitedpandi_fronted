import { request } from "./api"

const BASE = "/insurance-certificates"

const send = (path, method, body) =>
  request(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })

function list(path, params) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value) query.set(key, String(value))
  })
  return request(`${BASE}${path}?${query.toString()}`)
}

export const listCertificates = (params) => list("", params)
export const listActivity = (params) => list("/activity", params)
export const listHistory = (params) => list("/history", params)
export const saveCertificate = (id, values) => (id ? send(`/${id}`, "PUT", values) : send("", "POST", values))
export const changeCertificateStatus = (id, status, reason) => send(`/${id}/status`, "PATCH", { status, reason })
export const deleteCertificate = (id) => request(`${BASE}/${id}`, { method: "DELETE" })
