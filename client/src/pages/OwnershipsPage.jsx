import { useEffect, useState } from 'react';

import api from '../services/api';

function OwnershipsPage() {
  const [ownerships, setOwnerships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchOwnerships() {
      try {
        const response = await api.get('/ownerships');
        setOwnerships(response.data);
      } catch (error) {
        setError(
          error.response?.data?.message ||
          'Unable to load ownership records.',
        );
      } finally {
        setLoading(false);
      }
    }

    fetchOwnerships();
  }, []);

  function formatDate(date) {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-KE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  const activeCount = ownerships.filter(
    (ownership) => !ownership.endDate,
  ).length;

  if (loading) {
    return <p className="text-slate-600">Loading ownership records...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Property Ownership
        </h1>

        <p className="mt-1 text-slate-500">
          View property ownership records and their history.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Ownership Records
          </p>

          <p className="mt-2 text-3xl font-bold text-blue-800">
            {ownerships.length}
          </p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Active Ownership Records
          </p>

          <p className="mt-2 text-3xl font-bold text-green-700">
            {activeCount}
          </p>
        </div>
      </div>

      {ownerships.length === 0 ? (
        <div className="rounded-xl bg-white p-6 text-slate-500 shadow-sm">
          No ownership records have been registered yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Owner</th>
                  <th className="px-5 py-4 font-semibold">Unit</th>
                  <th className="px-5 py-4 font-semibold">Building</th>
                  <th className="px-5 py-4 font-semibold">Start Date</th>
                  <th className="px-5 py-4 font-semibold">End Date</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {ownerships.map((ownership) => {
                  const isActive = !ownership.endDate;

                  return (
                    <tr key={ownership.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {ownership.resident?.fullName || '—'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {ownership.unit?.unitNumber || '—'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {ownership.unit?.building?.name || '—'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(ownership.startDate)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(ownership.endDate)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            isActive
                              ? 'bg-green-100 text-green-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {isActive ? 'Active' : 'Ended'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="mt-4 text-sm text-slate-500">
        Showing {ownerships.length} ownership records.
      </p>
    </div>
  );
}

export default OwnershipsPage;