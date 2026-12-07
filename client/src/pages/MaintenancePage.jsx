import { useEffect, useState } from 'react';
import api from '../services/api';

function MaintenancePage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchRequests() {
      try {
        const response = await api.get('/maintenance');
        setRequests(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load maintenance requests.',
        );
      } finally {
        setLoading(false);
      }
    }

    fetchRequests();
  }, []);

  const completed = requests.filter(
    (request) => request.status === 'COMPLETED',
  ).length;

  const pending = requests.filter(
    (request) =>
      request.status === 'SUBMITTED' ||
      request.status === 'REVIEWED',
  ).length;

  const active = requests.filter(
    (request) =>
      request.status === 'ASSIGNED' ||
      request.status === 'IN_PROGRESS',
  ).length;

  function statusStyle(status) {
    const styles = {
      SUBMITTED: 'bg-yellow-100 text-yellow-800',
      REVIEWED: 'bg-blue-100 text-blue-800',
      ASSIGNED: 'bg-purple-100 text-purple-800',
      IN_PROGRESS: 'bg-orange-100 text-orange-800',
      COMPLETED: 'bg-green-100 text-green-800',
    };

    return styles[status] || 'bg-slate-100 text-slate-700';
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Maintenance Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor and manage maintenance requests across the estate.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-100 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Requests', value: requests.length },
          { label: 'Pending Review', value: pending },
          { label: 'Active Work', value: active },
          { label: 'Completed', value: completed },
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

      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-800">
            Maintenance Requests
          </h2>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-slate-500">
            Loading maintenance requests...
          </p>
        ) : requests.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No maintenance requests found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Request</th>
                  <th className="px-6 py-3">Resident</th>
                  <th className="px-6 py-3">Unit</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Technician</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Date Submitted</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {requests.map((request) => (
                  <tr key={request.id}>
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-800">
                        {request.title}
                      </p>
                      <p className="mt-1 max-w-xs text-xs text-slate-500">
                        {request.description}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-slate-700">
                      {request.resident?.fullName || '—'}
                    </td>

                    <td className="px-6 py-4 text-slate-700">
                      {request.unit?.unitNumber || '—'}
                    </td>

                    <td className="px-6 py-4 text-slate-700">
                      {request.category?.replaceAll('_', ' ')}
                    </td>

                    <td className="px-6 py-4 text-slate-700">
                      {request.workOrder?.technician?.email || 'Not assigned'}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(request.status)}`}
                      >
                        {request.status?.replaceAll('_', ' ')}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {new Date(request.createdAt).toLocaleDateString('en-KE')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default MaintenancePage;