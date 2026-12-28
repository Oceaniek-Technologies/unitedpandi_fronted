const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? "https://unitedpandi-backend.onrender.com/api"
    : "http://localhost:8001/api")

export default API_URL
