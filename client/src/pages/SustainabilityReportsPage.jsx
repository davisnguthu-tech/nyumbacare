import { useEffect, useState } from 'react';
import api from '../services/api';

function SustainabilityReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchReports() {
      try {
        const response = await api.get('/sustainability-reports');
        setReports(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load sustainability reports.',
        );
      } finally {
        setLoading(false);
      }
    }

    fetchReports();
  }, []);

  function formatDate(date) {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-KE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  const totalQuantity = reports.reduce(
    (total, report) => total + Number(report.quantity || 0),
    0,
  );

  const categories = new Set(reports.map((report) => report.category));

  if (loading) {
    return (
      <div className="p-6 text-slate-600">
        Loading sustainability reports...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Sustainability Reports
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Formal environmental and resource-management reports for Mwangaza Court.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Reports</p>
          <p className="mt-2 text-3xl font-bold text-slate-800">
            {reports.length}
          </p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Report Categories</p>
          <p className="mt-2 text-3xl font-bold text-blue-700">
            {categories.size}
          </p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
  Total Reported Quantity (Mixed Units)
</p>
<p className="mt-2 text-3xl font-bold text-green-700">
  {totalQuantity.toLocaleString('en-KE')}
</p>
<p className="mt-1 text-xs text-slate-400">
  Simple sum of reported quantities across different measurement units.
  This is not a combined environmental measurement.
</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-800">
            Estate Sustainability Records
          </h2>
        </div>

        {reports.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No sustainability reports have been submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  {[
                    'Report',
                    'Category',
                    'Quantity',
                    'Reporting Period',
                    'Submitted By',
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {reports.map((report) => (
                  <tr key={report.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-800">
                        {report.title}
                      </p>
                      <p className="mt-1 max-w-xs text-xs text-slate-500">
                        {report.description}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {report.category?.replaceAll('_', ' ') || '—'}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {Number(report.quantity || 0).toLocaleString('en-KE')}{' '}
                      {report.measurementUnit || ''}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {formatDate(report.reportingPeriodStart)}
                      {' – '}
                      {formatDate(report.reportingPeriodEnd)}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {report.submittedBy?.fullName ||
                        report.submittedBy?.email ||
                        'Estate Management'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {reports.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reports.map((report) => (
            <div
              key={report.id}
              className="rounded-xl bg-white p-5 shadow-sm"
            >
              <h3 className="font-semibold text-slate-800">
                {report.title}
              </h3>

              <div className="mt-4">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Actions Taken
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {report.actionsTaken || 'No actions recorded.'}
                </p>
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Recommendations
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {report.recommendations || 'No recommendations recorded.'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SustainabilityReportsPage;