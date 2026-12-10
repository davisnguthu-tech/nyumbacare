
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
import MyRequestsPage from './pages/MyRequestsPage';
import WorkOrdersPage from './pages/WorkOrdersPage';
import FacilitiesPage from './pages/FacilitiesPage';
import BookingsPage from './pages/BookingsPage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import EnvironmentalReportsPage from './pages/EnvironmentalReportsPage';
import SustainabilityReportsPage from './pages/SustainabilityReportsPage';

import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

const ALL_ROLES = [
  'RESIDENT',
  'ESTATE_MANAGER',
  'TECHNICIAN',
  'ADMIN',
];

const MANAGEMENT_ROLES = ['ESTATE_MANAGER', 'ADMIN'];

const RESIDENT_MANAGEMENT_ROLES = [
  'RESIDENT',
  'ESTATE_MANAGER',
  'ADMIN',
];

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

          <Route
            element={<ProtectedRoute allowedRoles={ALL_ROLES} />}
          >
            <Route path="/dashboard" element={<DashboardPage />} />
          </Route>

          <Route
            element={<ProtectedRoute allowedRoles={MANAGEMENT_ROLES} />}
          >
            <Route path="/buildings" element={<BuildingsPage />} />
            <Route path="/units" element={<UnitsPage />} />
            <Route path="/residents" element={<ResidentsPage />} />
            <Route path="/ownerships" element={<OwnershipsPage />} />
            <Route path="/assignments" element={<AssignmentsPage />} />
            <Route
              path="/sustainability-reports"
              element={<SustainabilityReportsPage />}
            />
          </Route>

          <Route
            element={
              <ProtectedRoute
                allowedRoles={['RESIDENT', 'ESTATE_MANAGER', 'ADMIN']}
              />
            }
          >
            <Route path="/maintenance" element={<MaintenancePage />} />
            <Route path="/bookings" element={<BookingsPage />} />
            <Route path="/announcements" element={<AnnouncementsPage />} />
            <Route
              path="/environmental-reports"
              element={<EnvironmentalReportsPage />}
            />
          </Route>

          <Route
            element={<ProtectedRoute allowedRoles={['RESIDENT']} />}
          >
            <Route path="/my-requests" element={<MyRequestsPage />} />
          </Route>

          <Route
            element={
              <ProtectedRoute
                allowedRoles={['ESTATE_MANAGER', 'TECHNICIAN', 'ADMIN']}
              />
            }
          >
            <Route path="/work-orders" element={<WorkOrdersPage />} />
          </Route>

          <Route
            element={
              <ProtectedRoute
                allowedRoles={[
                  'RESIDENT',
                  'ESTATE_MANAGER',
                  'TECHNICIAN',
                  'ADMIN',
                ]}
              />
            }
          >
            <Route path="/facilities" element={<FacilitiesPage />} />
          </Route>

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
