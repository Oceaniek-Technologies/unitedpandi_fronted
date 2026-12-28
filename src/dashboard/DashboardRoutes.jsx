import { Navigate, Route, Routes } from "react-router-dom"
import DashboardLayout from "./DashboardLayout"
import RequireAdmin from "./RequireAdmin"
import { CertificateHistoryPage, VerificationActivityPage } from "./pages/CertificateLogPages"
import CertificatesPage from "./pages/CertificatesPage"
import ContactsPage from "./pages/ContactsPage"
import OverviewPage from "./pages/OverviewPage"
import ProfilePage from "./pages/ProfilePage"

/** Mounted at /dashboard/* (lazy loaded from App.jsx, so the public site bundle stays the same). */
export default function DashboardRoutes() {
  return (
    <RequireAdmin>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route index element={<OverviewPage />} />
          <Route path="certificates" element={<CertificatesPage />} />
          <Route path="verification-activity" element={<VerificationActivityPage />} />
          <Route path="certificate-history" element={<CertificateHistoryPage />} />
          <Route path="contacts" element={<ContactsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </RequireAdmin>
  )
}
