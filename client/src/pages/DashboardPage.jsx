import { useEffect, useState } from 'react';

import api from '../services/api';

function DashboardPage() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchOverview() {
      try {
        const response = await api.get('/dashboard/overview');
        setOverview(response.data);
      } catch (error) {
        setError(
          error.response?.data?.message ||
          'Unable to load dashboard information.',
        );
      } finally {
        setLoading(false);
      }
    }

    fetchOverview();
  }, []);

  if (loading) {
    return <p className="text-slate-600">Loading dashboard...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  const statistics = [
    { title: 'Buildings', value: overview.buildings.total },
    { title: 'Total Units', value: overview.units.total },
    { title: 'Occupied Units', value: overview.units.occupied },
    { title: 'Vacant Units', value: overview.units.vacant },
    { title: 'Residents', value: overview.residents.total },
    { title: 'Maintenance Requests', value: overview.maintenance.total },
    { title: 'Facility Bookings', value: overview.bookings.total },
    { title: 'Environmental Reports', value: overview.environmentalReports.total },
    { title: 'Sustainability Reports', value: overview.sustainabilityReports.total },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Overview
        </h1>

        <p className="mt-1 text-slate-500">
          Welcome to your estate management dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {statistics.map((item) => (
          <div
            key={item.title}
            className="rounded-xl bg-white p-6 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">
              {item.title}
            </p>

            <p className="mt-3 text-3xl font-bold text-blue-800">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DashboardPage;