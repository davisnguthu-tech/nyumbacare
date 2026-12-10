
import { useEffect, useState } from 'react';
import api from '../services/api';

function MyRequestsPage() {
  const [maintenanceRequests, setMaintenanceRequests] = useState([]);
  const [environmentalReports, setEnvironmentalReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchMyRequests() {
      try {
        setLoading(true);
        setError('');

        const [maintenanceResponse, environmentalResponse] =
          await Promise.all([
            api.get('/maintenance/my-requests'),
            api.get('/environmental-reports/my-reports'),
          ]);

        setMaintenanceRequests(maintenanceResponse.data);
        setEnvironmentalReports(environmentalResponse.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load your requests. Please try again.',
        );
      } finally {
        setLoading(false);
      }
    }

    fetchMyRequests();
  }, []);

  function statusStyle(status) {
    const styles = {
      SUBMITTED: 'bg-yellow-100 text-yellow-800',
      REVIEWED: 'bg-blue-100 text-blue-800',
      ASSIGNED: 'bg-indigo-100 text-indigo-800',
      IN_PROGRESS: 'bg-orange-100 text-orange-800',
      UNDER_REVIEW: 'bg-blue-100 text-blue-800',
      ACTION_TAKEN: 'bg-orange-100 text-orange-800',
      COMPLETED: 'bg-green-100 text-green-800',
      RESOLVED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
      CANCELLED: 'bg-slate-100 text-slate-700',
    };

    return styles[status] || 'bg-slate-100 text-slate-700';
  }

  function formatStatus(status) {
    return status?.replaceAll('_', ' ') || 'Unknown';
  }

  function formatDate(date) {
    return date
      ? new Date(date).toLocaleDateString('en-KE')
      : '—';
  }

  const totalRequests =
    maintenanceRequests.length + environmentalReports.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          My Requests
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View your maintenance and environmental reports and track their progress.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-100 p-4 text-sm text-red-700">
          {Array.isArray(error) ? error.join(', ') : error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
          Loading your requests...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Requests</p>
              <p className="mt-2 text-3xl font-bold text-slate-800">
                {totalRequests}
              </p>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Maintenance Requests</p>
              <p className="mt-2 text-3xl font-bold text-slate-800">
                {maintenanceRequests.length}
              </p>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Environmental Reports</p>
              <p className="mt-2 text-3xl font-bold text-slate-800">
                {environmentalReports.length}
              </p>
            </div>
          </div>

          <section className="overflow-hidden rounded-xl bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="font-semibold text-slate-800">
                My Maintenance Requests
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Issues reported within your residential unit.
              </p>
            </div>

            {maintenanceRequests.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                You have not submitted any maintenance requests.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {maintenanceRequests.map((request) => (
                  <div key={request.id} className="space-y-3 p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-slate-800">
                          {request.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {request.category?.replaceAll('_', ' ')}
                          {' · '}
                          Unit {request.unit?.unitNumber || '—'}
                          {' · '}
                          {request.unit?.building?.name || '—'}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(request.status)}`}
                      >
                        {formatStatus(request.status)}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600">
                      {request.description}
                    </p>

                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
                      <span>
                        Reported: {formatDate(request.createdAt)}
                      </span>

                      {request.workOrder?.technician?.email && (
                        <span>
                          Technician: {request.workOrder.technician.email}
                        </span>
                      )}
                    </div>

                    {request.workOrder?.notes && (
                      <div className="rounded-lg bg-slate-50 p-3">
                        <p className="text-xs font-semibold text-slate-700">
                          Technician Update
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          {request.workOrder.notes}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="overflow-hidden rounded-xl bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="font-semibold text-slate-800">
                My Environmental Reports
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Environmental concerns reported within the estate.
              </p>
            </div>

            {environmentalReports.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                You have not submitted any environmental reports.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {environmentalReports.map((report) => (
                  <div key={report.id} className="space-y-3 p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-slate-800">
                          {report.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {report.category?.replaceAll('_', ' ')}
                          {' · '}
                          {report.location}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(report.status)}`}
                      >
                        {formatStatus(report.status)}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600">
                      {report.description}
                    </p>

                    <p className="text-xs text-slate-500">
                      Reported: {formatDate(report.createdAt)}
                    </p>

                    {report.actionTaken && (
                      <div className="rounded-lg bg-green-50 p-3">
                        <p className="text-xs font-semibold text-green-800">
                          Estate Management Update
                        </p>
                        <p className="mt-1 text-sm text-green-700">
                          {report.actionTaken}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default MyRequestsPage;
