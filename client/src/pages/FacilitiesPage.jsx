
import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function FacilitiesPage() {
  const { user } = useAuth();
  const isResident = user?.role === 'RESIDENT';

  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchFacilities() {
      try {
        const response = await api.get('/facilities');
        setFacilities(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load estate facilities.',
        );
      } finally {
        setLoading(false);
      }
    }

    fetchFacilities();
  }, []);

  const bookingRequired = facilities.filter(
    (facility) => facility.requiresBooking,
  ).length;

  const openAccess = facilities.length - bookingRequired;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          {isResident ? 'Estate Facilities' : 'Facilities Management'}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          {isResident
            ? 'Explore shared facilities at Mwangaza Court and check which ones require booking.'
            : 'View and manage shared facilities at Mwangaza Court.'}
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-100 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Facilities', value: facilities.length },
          { label: 'Booking Required', value: bookingRequired },
          { label: 'Open Access', value: openAccess },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-800">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="rounded-xl bg-white p-6 text-sm text-slate-500 shadow-sm">
          Loading estate facilities...
        </div>
      ) : facilities.length === 0 ? (
        <div className="rounded-xl bg-white p-6 text-sm text-slate-500 shadow-sm">
          No facilities found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {facilities.map((facility) => (
            <div
              key={facility.id}
              className="rounded-xl bg-white p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-800">
                    {facility.name}
                  </h2>

                  <p className="mt-2 text-sm text-slate-600">
                    {facility.description || 'No description available.'}
                  </p>
                </div>

                {!isResident && (
                  <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                    Facility #{facility.id}
                  </span>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    facility.requiresBooking
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-green-100 text-green-800'
                  }`}
                >
                  {facility.requiresBooking
                    ? 'Booking Required'
                    : 'Open Access'}
                </span>

                {!isResident && (
                  <p className="text-xs text-slate-500">
                    {facility._count?.bookings ?? 0} bookings recorded
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default FacilitiesPage;
