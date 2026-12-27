import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import API_URL from "../content.js"
import { isTokenExpired } from "../utils/session.js"

export const loginUser = createAsyncThunk(
  "auth/login",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        return rejectWithValue(data.message || "Invalid email or password")
      }

      const userData = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        isAdmin: data.user.isAdmin,
        role: data.user.isAdmin ? "admin" : "user",
      }

      localStorage.setItem("token", data.token)
      if (data.refreshToken) localStorage.setItem("refreshToken", data.refreshToken)
      localStorage.setItem("user", JSON.stringify(userData))

      return userData
    } catch {
      return rejectWithValue("Login failed. Is the backend running?")
    }
  },
)

export const logoutUser = createAsyncThunk("auth/logout", async () => {
  localStorage.removeItem("user")
  localStorage.removeItem("token")
  localStorage.removeItem("refreshToken")
  return null
})

const getUserFromStorage = () => {
  const user = localStorage.getItem("user")
  const token = localStorage.getItem("token")
  const refreshToken = localStorage.getItem("refreshToken")
  const accessOk = token && !isTokenExpired(token)
  const refreshOk = refreshToken && !isTokenExpired(refreshToken)
  if (!user || (!accessOk && !refreshOk)) {
    if ((token && isTokenExpired(token)) || (refreshToken && isTokenExpired(refreshToken))) {
      sessionStorage.setItem("auth-reason", "expired")
    }
    localStorage.removeItem("user")
    localStorage.removeItem("token")
    localStorage.removeItem("refreshToken")
    return null
  }
  try {
    return JSON.parse(user)
  } catch {
    return null
  }
}

const initialState = {
  user: getUserFromStorage(),
  isLoading: false,
  error: null,
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null
      })
  },
})

export const { clearError } = authSlice.actions
export default authSlice.reducer
