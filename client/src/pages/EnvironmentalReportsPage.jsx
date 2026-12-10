
import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function EnvironmentalReportsPage() {
  const { user } = useAuth();
  const isResident = user?.role === 'RESIDENT';

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savingReportId, setSavingReportId] = useState(null);
  const [reviewForms, setReviewForms] = useState({});

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'WASTE_DISPOSAL',
    location: '',
  });

  async function fetchReports() {
    try {
      setLoading(true);
      setError('');

      const endpoint = isResident
        ? '/environmental-reports/my-reports'
        : '/environmental-reports';

      const response = await api.get(endpoint);
      setReports(response.data);

      const initialForms = {};

      response.data.forEach((report) => {
        initialForms[report.id] = {
          status:
            report.status === 'SUBMITTED'
              ? 'UNDER_REVIEW'
              : report.status,
          actionTaken: '',
        };
      });

      setReviewForms(initialForms);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load environmental reports.',
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchReports();
  }, [isResident]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleReviewChange(reportId, field, value) {
    setReviewForms((previous) => ({
      ...previous,
      [reportId]: {
        ...previous[reportId],
        [field]: value,
      },
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await api.post('/environmental-reports', form);

      setSuccess(
        'Your environmental concern has been submitted successfully.',
      );

      setForm({
        title: '',
        description: '',
        category: 'WASTE_DISPOSAL',
        location: '',
      });

      await fetchReports();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to submit your environmental report.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReview(reportId) {
    const review = reviewForms[reportId];

    if (!review) return;

    if (
      review.status === 'ACTION_TAKEN' &&
      !review.actionTaken?.trim()
    ) {
      setError('Please describe the action taken before saving.');
      setSuccess('');
      return;
    }

    setSavingReportId(reportId);
    setError('');
    setSuccess('');

    try {
      const payload = {
        status: review.status,
      };

      if (review.actionTaken?.trim()) {
        payload.actionTaken = review.actionTaken.trim();
      }

      const response = await api.patch(
        `/environmental-reports/${reportId}/review`,
        payload,
      );

      setReports((previous) =>
        previous.map((report) =>
          report.id === reportId ? response.data : report,
        ),
      );

      // Clear the editable field after saving.
      // The saved action remains visible in its separate display section.
      setReviewForms((previous) => ({
        ...previous,
        [reportId]: {
          status: response.data.status,
          actionTaken: '',
        },
      }));

      setSuccess(
        `Environmental report #${reportId} updated successfully.`,
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to update the environmental report.',
      );
    } finally {
      setSavingReportId(null);
    }
  }

  const submitted = reports.filter(
    (report) => report.status === 'SUBMITTED',
  ).length;

  const underReview = reports.filter(
    (report) => report.status === 'UNDER_REVIEW',
  ).length;

  const actionTakenCount = reports.filter(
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

  function formatDate(date) {
    return new Date(date).toLocaleDateString('en-KE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  return (
    <div className="w-full min-w-0 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Environmental Reports
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          {isResident
            ? 'Report environmental concerns within your residential estate and track their progress.'
            : 'Review environmental concerns reported by estate residents and record management actions.'}
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-100 p-4 text-sm text-red-700">
          {Array.isArray(error) ? error.join(', ') : error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-100 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {isResident && (
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-1 text-lg font-semibold text-slate-800">
            Report an Environmental Concern
          </h2>

          <p className="mb-5 text-sm text-slate-500">
            Describe the environmental issue and where you observed it.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Report Title
              </label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                minLength={5}
                maxLength={120}
                required
                placeholder="e.g. Waste accumulation near Block A"
                className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Category
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
              >
                <option value="WATER_LEAK">Water Leak</option>
                <option value="WATER_WASTAGE">Water Wastage</option>
                <option value="ELECTRICITY_WASTAGE">Electricity Wastage</option>
                <option value="WASTE_DISPOSAL">Waste Disposal</option>
                <option value="RECYCLING">Recycling</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Location of Concern
              </label>
              <input
                type="text"
                name="location"
                value={form.location}
                onChange={handleChange}
                minLength={3}
                maxLength={200}
                required
                placeholder="e.g. Near Block A entrance, Mwangaza Court"
                className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                minLength={10}
                maxLength={2000}
                required
                rows={4}
                placeholder="Describe the environmental concern in detail..."
                className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Environmental Report'}
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Total Reports', value: reports.length },
          { label: 'Submitted', value: submitted },
          { label: 'Under Review', value: underReview },
          { label: 'Action Taken', value: actionTakenCount },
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

      {loading ? (
        <div className="rounded-xl bg-white p-6 text-sm text-slate-500 shadow-sm">
          Loading environmental reports...
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-xl bg-white p-6 text-sm text-slate-500 shadow-sm">
          No environmental reports found.
        </div>
      ) : isResident ? (
        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="font-semibold text-slate-800">
              My Environmental Reports
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {reports.map((report) => (
              <div key={report.id} className="space-y-3 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-800">
                      {report.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Reported {formatDate(report.createdAt)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(report.status)}`}
                  >
                    {report.status?.replaceAll('_', ' ')}
                  </span>
                </div>

                <p className="text-sm text-slate-600">
                  {report.description}
                </p>

                <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                  <p className="text-slate-600">
                    <span className="font-medium text-slate-700">Category:</span>{' '}
                    {report.category?.replaceAll('_', ' ')}
                  </p>
                  <p className="text-slate-600">
                    <span className="font-medium text-slate-700">Location:</span>{' '}
                    {report.location}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="mb-1 text-xs font-semibold uppercase text-slate-500">
                    Management Action
                  </p>
                  <p className="whitespace-pre-wrap break-words text-sm text-slate-700">
                    {report.actionTaken || 'No management action recorded yet.'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <h2 className="font-semibold text-slate-800">
              Resident Environmental Concerns
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Review each report and update its status and management action.
            </p>
          </div>

          {reports.map((report) => {
            const review = reviewForms[report.id] || {
              status: 'UNDER_REVIEW',
              actionTaken: '',
            };

            const isResolved = report.status === 'RESOLVED';

            return (
              <article
                key={report.id}
                className="min-w-0 rounded-xl bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase text-slate-400">
                      Environmental Report #{report.id}
                    </p>
                    <h3 className="mt-1 break-words text-lg font-semibold text-slate-800">
                      {report.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Reported by {report.resident?.fullName || 'Unknown resident'}
                    </p>
                  </div>

                  <span
                    className={`w-fit shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(report.status)}`}
                  >
                    {report.status?.replaceAll('_', ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">
                      Category
                    </p>
                    <p className="mt-1 text-sm text-slate-700">
                      {report.category?.replaceAll('_', ' ')}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">
                      Location
                    </p>
                    <p className="mt-1 break-words text-sm text-slate-700">
                      {report.location}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">
                      Date Reported
                    </p>
                    <p className="mt-1 text-sm text-slate-700">
                      {formatDate(report.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="mb-4 rounded-lg bg-slate-50 p-4">
                  <p className="mb-1 text-xs font-semibold uppercase text-slate-500">
                    Resident's Description
                  </p>
                  <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                    {report.description}
                  </p>
                </div>

                <div className="mb-5 rounded-lg border border-orange-100 bg-orange-50 p-4">
                  <p className="mb-2 text-xs font-semibold uppercase text-orange-800">
                    Saved Management Action
                  </p>
                  <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                    {report.actionTaken || 'No management action has been recorded yet.'}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
                  <h4 className="mb-4 font-semibold text-slate-800">
                    Management Review
                  </h4>

                  {isResolved ? (
                    <p className="text-sm font-medium text-green-700">
                      This report has been resolved.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                      <div className="min-w-0">
                        <label className="mb-1 block text-sm font-medium text-slate-700">
                          Update Status
                        </label>
                        <select
                          value={review.status}
                          onChange={(event) =>
                            handleReviewChange(
                              report.id,
                              'status',
                              event.target.value,
                            )
                          }
                          className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                          <option value="UNDER_REVIEW">Under Review</option>
                          <option value="ACTION_TAKEN">Action Taken</option>
                          <option value="RESOLVED">Resolved</option>
                        </select>
                      </div>

                      <div className="min-w-0 lg:row-span-2">
                        <label className="mb-1 block text-sm font-medium text-slate-700">
                          Management Action
                          {review.status === 'ACTION_TAKEN' && (
                            <span className="text-red-600"> *</span>
                          )}
                        </label>
                        <textarea
                          value={review.actionTaken}
                          onChange={(event) =>
                            handleReviewChange(
                              report.id,
                              'actionTaken',
                              event.target.value,
                            )
                          }
                          rows={5}
                          maxLength={2000}
                          placeholder="Enter the investigation findings or management action..."
                          className="w-full min-w-0 resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                        <p className="mt-1 text-xs text-slate-400">
                          {review.actionTaken.length}/2000 characters
                        </p>
                      </div>

                      <div className="flex items-start">
                        <button
                          type="button"
                          onClick={() => handleReview(report.id)}
                          disabled={savingReportId === report.id}
                          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {savingReportId === report.id
                            ? 'Saving...'
                            : 'Save Review'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default EnvironmentalReportsPage;
