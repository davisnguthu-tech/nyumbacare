
import { NavLink, Outlet, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const navigationByRole = {
    RESIDENT: [
      { name: 'Dashboard', path: '/dashboard' },
      { name: 'Report a Maintenance Issue', path: '/maintenance' },
      { name: 'Report an Environmental Issue', path: '/environmental-reports' },
      { name: 'My Requests', path: '/my-requests' },
      { name: 'Estate Facilities', path: '/facilities' },
      { name: 'My Facility Bookings', path: '/bookings' },
      { name: 'Estate Announcements', path: '/announcements' },
    ],

    ESTATE_MANAGER: [
      { name: 'Dashboard', path: '/dashboard' },
      { name: 'Buildings', path: '/buildings' },
      { name: 'Residential Units', path: '/units' },
      { name: 'Residents', path: '/residents' },
      { name: 'Property Ownership', path: '/ownerships' },
      { name: 'Occupancy Management', path: '/assignments' },
      { name: 'Maintenance Management', path: '/maintenance' },
      { name: 'Work Orders', path: '/work-orders' },
      { name: 'Facilities Management', path: '/facilities' },
      { name: 'Facility Bookings', path: '/bookings' },
      { name: 'Estate Announcements', path: '/announcements' },
      { name: 'Environmental Reports', path: '/environmental-reports' },
      { name: 'Sustainability Reports', path: '/sustainability-reports' },
    ],

    TECHNICIAN: [
      { name: 'Dashboard', path: '/dashboard' },
      { name: 'My Work Orders', path: '/work-orders' },
    ],

    ADMIN: [
      { name: 'Dashboard', path: '/dashboard' },
      { name: 'Buildings', path: '/buildings' },
      { name: 'Residential Units', path: '/units' },
      { name: 'Residents', path: '/residents' },
      { name: 'Property Ownership', path: '/ownerships' },
      { name: 'Occupancy Management', path: '/assignments' },
      { name: 'Maintenance Management', path: '/maintenance' },
      { name: 'Work Orders', path: '/work-orders' },
      { name: 'Facilities Management', path: '/facilities' },
      { name: 'Facility Bookings', path: '/bookings' },
      { name: 'Estate Announcements', path: '/announcements' },
      { name: 'Environmental Reports', path: '/environmental-reports' },
      { name: 'Sustainability Reports', path: '/sustainability-reports' },
    ],
  };

  const navigation = navigationByRole[user?.role] || [];

  const roleTitles = {
    RESIDENT: 'Resident Portal',
    ESTATE_MANAGER: 'Estate Management Portal',
    TECHNICIAN: 'Technician Portal',
    ADMIN: 'Administrator Portal',
  };

  const portalTitle = roleTitles[user?.role] || 'NyumbaCare Portal';

  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="hidden w-64 flex-col bg-slate-900 text-white md:flex">
        <div className="border-b border-slate-700 px-6 py-6">
          <h1 className="text-2xl font-bold text-white">NyumbaCare</h1>
          <p className="mt-1 text-xs text-slate-400">
            Affordable Housing Estate Management
          </p>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `block rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-700 p-4">
          <p className="text-sm font-semibold">{user?.email}</p>
          <p className="mt-1 text-xs text-slate-400">
            {user?.role?.replaceAll('_', ' ')}
          </p>
          <button
            onClick={handleLogout}
            className="mt-4 w-full rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between bg-white px-6 py-4 shadow-sm md:px-8">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              {portalTitle}
            </h2>
            <p className="text-xs text-slate-500">
              Mwangaza Court - Embakasi, Nairobi
            </p>
          </div>

          <div className="text-right md:hidden">
            <p className="text-sm font-semibold text-slate-800">
              {user?.email}
            </p>
            <p className="text-xs text-slate-500">
              {user?.role?.replaceAll('_', ' ')}
            </p>
            <button
              onClick={handleLogout}
              className="mt-1 text-xs font-semibold text-red-600"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
