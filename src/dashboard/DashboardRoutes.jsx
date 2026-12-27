import { Navigate, Route, Routes } from "react-router-dom"
import DashboardLayout from "./DashboardLayout"
import RequireAdmin from "./RequireAdmin"
import ContactsPage from "./pages/ContactsPage"
import OverviewPage from "./pages/OverviewPage"
import ProfilePage from "./pages/ProfilePage"
import RecordsPage from "./pages/RecordsPage"

/** Mounted at /dashboard/* (lazy loaded from App.jsx, so the public site bundle stays the same). */
export default function DashboardRoutes() {
  return (
    <RequireAdmin>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route index element={<OverviewPage />} />
          <Route path="documents" element={<RecordsPage />} />
          <Route path="documents/:type" element={<RecordsPage />} />
          <Route path="expiring" element={<RecordsPage mode="expiring" />} />
          <Route path="contacts" element={<ContactsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </RequireAdmin>
  )
}
