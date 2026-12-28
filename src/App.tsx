"use client"

import { lazy, Suspense, useEffect } from "react"
import { Navigate, Route, Routes, useLocation } from "react-router-dom"
import { AnimatePresence } from "framer-motion"
import { useDispatch } from "react-redux"
import Navbar from "./components/Navbar"
import Footer from "./components/Footer"
import Home from "./pages/Home"
import About from "./pages/About"
import Services from "./pages/Services"
import Contact from "./pages/Contact"
import VerifyCertificate from "./pages/VerifyCertificate"
import LoginPage from "./pages/LoginPage"
import LoadingSpinner from "./components/LoadingSpinner"
import { logoutUser } from "./store/authSlice"
import { ensureAccessToken, isTokenExpired } from "./utils/session.js"

const DashboardRoutes = lazy(() => import("./dashboard/DashboardRoutes"))

const isDashboardPath = (pathname: string) =>
  pathname === "/dashboard" || pathname.startsWith("/dashboard/")

function App() {
  const location = useLocation()
  const dispatch = useDispatch()
  const inDashboard = isDashboardPath(location.pathname)
  const hideSiteChrome = inDashboard || location.pathname === "/login"

  useEffect(() => {
    let cancelled = false
    const token = localStorage.getItem("token")
    const refreshToken = localStorage.getItem("refreshToken")
    if (token && !isTokenExpired(token)) return undefined
    if (!refreshToken) {
      if (token || localStorage.getItem("user")) dispatch(logoutUser() as never)
      return undefined
    }
    ensureAccessToken().then((ok) => {
      if (!cancelled && !ok) dispatch(logoutUser() as never)
    })
    return () => {
      cancelled = true
    }
  }, [dispatch])

  if (hideSiteChrome) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/dashboard/*"
          element={
            <Suspense
              fallback={<LoadingSpinner />}
            >
              <DashboardRoutes />
            </Suspense>
          }
        />
        <Route path="/profile" element={<Navigate to="/dashboard/profile" replace />} />
      </Routes>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-brand-mist text-brand-ink">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/verify-certificate" element={<VerifyCertificate />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard/*" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  )
}

export default App
