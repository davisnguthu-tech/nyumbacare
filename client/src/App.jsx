import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';

import { useAuth } from './context/AuthContext';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import BuildingsPage from './pages/BuildingsPage';
import UnitsPage from './pages/UnitsPage';
import ResidentsPage from './pages/ResidentsPage';
import OwnershipsPage from './pages/OwnershipsPage';
import AssignmentsPage from './pages/AssignmentsPage';
import MaintenancePage from './pages/MaintenancePage';
import WorkOrdersPage from './pages/WorkOrdersPage';
import FacilitiesPage from './pages/FacilitiesPage';
import BookingsPage from './pages/BookingsPage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import EnvironmentalReportsPage from './pages/EnvironmentalReportsPage';
import SustainabilityReportsPage from './pages/SustainabilityReportsPage';

import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated
            ? <Navigate to="/dashboard" replace />
            : <LoginPage />
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/buildings" element={<BuildingsPage />} />
          <Route path="/units" element={<UnitsPage />} />
          <Route path="/residents" element={<ResidentsPage />} />
          <Route path="/ownerships" element={<OwnershipsPage />} />
          <Route path="/assignments" element={<AssignmentsPage />} />
          <Route path="/maintenance" element={<MaintenancePage />} />
          <Route path="/work-orders" element={<WorkOrdersPage />} />
          <Route path="/facilities" element={<FacilitiesPage />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="/announcements" element={<AnnouncementsPage />} />
          <Route path="/environmental-reports" element={<EnvironmentalReportsPage />} />
          <Route path="/sustainability-reports" element={<SustainabilityReportsPage />} />
        </Route>
      </Route>

      <Route
        path="*"
        element={
          <Navigate
            to={isAuthenticated ? '/dashboard' : '/login'}
            replace
          />
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;