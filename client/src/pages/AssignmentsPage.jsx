import { useEffect, useState } from 'react';

import api from '../services/api';

function AssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchAssignments() {
      try {
        const response = await api.get('/assignments');
        setAssignments(response.data);
      } catch (error) {
        setError(
          error.response?.data?.message ||
          'Unable to load occupancy records.',
        );
      } finally {
        setLoading(false);
      }
    }

    fetchAssignments();
  }, []);

  function formatDate(date) {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-KE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  function formatRent(rent) {
    if (rent === null || rent === undefined) return '—';

    return `KSh ${Number(rent).toLocaleString('en-KE')}`;
  }

  const activeAssignments = assignments.filter(
    (assignment) => !assignment.endDate,
  );

  if (loading) {
    return <p className="text-slate-600">Loading occupancy records...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Occupancy Management
        </h1>

        <p className="mt-1 text-slate-500">
          View current residents, tenancy arrangements and occupancy history.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Assignments
          </p>

          <p className="mt-2 text-3xl font-bold text-blue-800">
            {assignments.length}
          </p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Active Occupancies
          </p>

          <p className="mt-2 text-3xl font-bold text-green-700">
            {activeAssignments.length}
          </p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Ended Assignments
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-700">
            {assignments.length - activeAssignments.length}
          </p>
        </div>
      </div>

      {assignments.length === 0 ? (
        <div className="rounded-xl bg-white p-6 text-slate-500 shadow-sm">
          No occupancy records have been registered yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Resident</th>
                  <th className="px-5 py-4 font-semibold">Unit</th>
                  <th className="px-5 py-4 font-semibold">Building</th>
                  <th className="px-5 py-4 font-semibold">Occupancy Type</th>
                  <th className="px-5 py-4 font-semibold">Monthly Rent</th>
                  <th className="px-5 py-4 font-semibold">Start Date</th>
                  <th className="px-5 py-4 font-semibold">End Date</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {assignments.map((assignment) => {
                  const isActive = !assignment.endDate;

                  return (
                    <tr key={assignment.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {assignment.resident?.fullName || '—'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {assignment.unit?.unitNumber || '—'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {assignment.unit?.building?.name || '—'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {assignment.occupancyType?.replaceAll('_', ' ')}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatRent(assignment.monthlyRent)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(assignment.startDate)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(assignment.endDate)}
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
        Showing {assignments.length} occupancy records.
      </p>
    </div>
  );
}

export default AssignmentsPage;