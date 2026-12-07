import { useEffect, useState } from 'react';
import api from '../services/api';

function EnvironmentalReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchReports() {
      try {
        const response = await api.get('/environmental-reports');
        setReports(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load environmental reports.',
        );
      } finally {
        setLoading(false);
      }
    }

    fetchReports();
  }, []);

  const submitted = reports.filter(
    (report) => report.status === 'SUBMITTED',
  ).length;

  const underReview = reports.filter(
    (report) => report.status === 'UNDER_REVIEW',
  ).length;

  const actionTaken = reports.filter(
    (report) => report.status === 'ACTION_TAKEN',
  ).length;

  const resolved = reports.filter(
    (report) => report.status === 'RESOLVED',
  ).length;

  function statusStyle(status) {
    const styles = {
      SUBMITTED: 'bg-yellow-100 text-yellow-800',
      UNDER_REVIEW: 'bg-blue-100 text-blue-800',
      ACTION_TAKEN: 'bg-orange-100 text-orange-800',
      RESOLVED: 'bg-green-100 text-green-800',
    };

    return styles[status] || 'bg-slate-100 text-slate-700';
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Environmental Reports
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review environmental concerns reported by estate residents.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-100 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Total Reports', value: reports.length },
          { label: 'Submitted', value: submitted },
          { label: 'Under Review', value: underReview },
          { label: 'Action Taken', value: actionTaken },
          { label: 'Resolved', value: resolved },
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
            Resident Environmental Concerns
          </h2>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-slate-500">
            Loading environmental reports...
          </p>
        ) : reports.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No environmental reports found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Report</th>
                  <th className="px-6 py-3">Resident</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Location</th>
                  <th className="px-6 py-3">Date Reported</th>
                  <th className="px-6 py-3">Action Taken</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {reports.map((report) => (
                  <tr key={report.id}>
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-800">
                        {report.title}
                      </p>
                      <p className="mt-1 max-w-xs text-xs text-slate-500">
                        {report.description}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-slate-700">
                      {report.resident?.fullName || '—'}
                    </td>

                    <td className="px-6 py-4 text-slate-700">
                      {report.category?.replaceAll('_', ' ')}
                    </td>

                    <td className="px-6 py-4 text-slate-700">
                      {report.location}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {new Date(report.createdAt).toLocaleDateString('en-KE')}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {report.actionTaken || 'No action recorded'}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(report.status)}`}
                      >
                        {report.status?.replaceAll('_', ' ')}
                      </span>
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

export default EnvironmentalReportsPage;