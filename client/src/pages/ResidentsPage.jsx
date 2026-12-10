
import { useEffect, useState } from 'react';

import api from '../services/api';

function ResidentsPage() {
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchResidents() {
      try {
        const response = await api.get('/residents');
        setResidents(response.data);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            'Unable to load residents.',
        );
      } finally {
        setLoading(false);
      }
    }

    fetchResidents();
  }, []);

  if (loading) {
    return <p className="text-slate-600">Loading residents...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Residents
        </h1>

        <p className="mt-1 text-slate-500">
          View registered residents and their housing information.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Registered Residents
          </p>

          <p className="mt-2 text-3xl font-bold text-blue-800">
            {residents.length}
          </p>
        </div>
      </div>

      {residents.length === 0 ? (
        <div className="rounded-xl bg-white p-6 text-slate-500 shadow-sm">
          No residents have been registered yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Resident</th>
                  <th className="px-5 py-4 font-semibold">Email</th>
                  <th className="px-5 py-4 font-semibold">Phone</th>
                  <th className="px-5 py-4 font-semibold">Ownership</th>
                  <th className="px-5 py-4 font-semibold">Occupancy</th>
                  <th className="px-5 py-4 font-semibold">Unit Details</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {residents.map((resident) => {
                  const activeAssignments =
                    resident.unitAssignments?.filter(
                      (assignment) => !assignment.endDate,
                    ) || [];

                  const ownerships = resident.unitOwnerships || [];

                  return (
                    <tr
                      key={resident.id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {resident.fullName}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {resident.user?.email || '—'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {resident.phone || '—'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {ownerships.length} record(s)
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {activeAssignments.length} active
                      </td>

                      <td className="px-5 py-4">
                        {activeAssignments.length > 0 ? (
                          <div className="space-y-3">
                            {activeAssignments.map((assignment) => (
                              <div key={assignment.id}>
                                <p className="font-semibold text-slate-800">
                                  {assignment.unit?.unitNumber || 'Unit unavailable'}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {assignment.unit?.building?.name || 'Building unavailable'}
                                </p>
                                <p className="text-xs font-medium text-blue-700">
                                  {assignment.occupancyType}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : ownerships.length > 0 ? (
                          <div className="space-y-3">
                            {ownerships.map((ownership) => (
                              <div key={ownership.id}>
                                <p className="font-semibold text-slate-800">
                                  {ownership.unit?.unitNumber || 'Unit unavailable'}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {ownership.unit?.building?.name || 'Building unavailable'}
                                </p>
                                <p className="text-xs font-medium text-amber-700">
                                  OWNER – NOT OCCUPYING
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-400">
                            No unit registered
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResidentsPage;
