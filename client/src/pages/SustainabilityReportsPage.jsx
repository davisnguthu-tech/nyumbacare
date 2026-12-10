
import { useEffect, useState } from 'react';
import api from '../services/api';

const INITIAL_FORM = {
  title: '',
  category: 'WATER_CONSUMPTION',
  description: '',
  quantity: '',
  measurementUnit: 'litres',
  reportingPeriodStart: '',
  reportingPeriodEnd: '',
  actionsTaken: '',
  recommendations: '',
};

const CATEGORIES = [
  { value: 'WATER_CONSUMPTION', label: 'Water Consumption' },
  { value: 'ELECTRICITY_CONSUMPTION', label: 'Electricity Consumption' },
  { value: 'WASTE_MANAGEMENT', label: 'Waste Management' },
  { value: 'RECYCLING', label: 'Recycling' },
  { value: 'OTHER', label: 'Other' },
];

function SustainabilityReportsPage() {
  const [reports, setReports] = useState([]);
  const [estateId, setEstateId] = useState('');
  const [estateName, setEstateName] = useState('');
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function fetchReports() {
    const response = await api.get('/sustainability-reports');
    setReports(Array.isArray(response.data) ? response.data : []);
  }

  async function fetchEstate() {
    const response = await api.get('/buildings');
    const buildings = Array.isArray(response.data) ? response.data : [];

    const estate = buildings.find((building) => building.estate?.id)?.estate;

    if (!estate) {
      throw new Error(
        'Unable to identify the estate. Please check that the estate and its buildings are registered.',
      );
    }

    setEstateId(estate.id);
    setEstateName(estate.name);
  }

  useEffect(() => {
    async function loadPage() {
      try {
        setError('');
        await Promise.all([fetchReports(), fetchEstate()]);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          'Unable to load sustainability reports.',
        );
      } finally {
        setLoading(false);
      }
    }

    loadPage();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!estateId) {
      setError('The estate could not be identified. Please refresh the page.');
      return;
    }

    if (
      new Date(form.reportingPeriodEnd) <
      new Date(form.reportingPeriodStart)
    ) {
      setError('The reporting period end date cannot be earlier than the start date.');
      return;
    }

    if (
      (form.quantity.trim() && !form.measurementUnit.trim()) ||
      (!form.quantity.trim() && form.measurementUnit.trim())
    ) {
      setError('Enter both a quantity and a measurement unit, or leave both blank.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      category: form.category,
      description: form.description.trim(),
      reportingPeriodStart: form.reportingPeriodStart,
      reportingPeriodEnd: form.reportingPeriodEnd,
      estateId: Number(estateId),
    };

    if (form.quantity.trim()) {
      payload.quantity = Number(form.quantity);
      payload.measurementUnit = form.measurementUnit.trim();
    }

    if (form.actionsTaken.trim()) {
      payload.actionsTaken = form.actionsTaken.trim();
    }

    if (form.recommendations.trim()) {
      payload.recommendations = form.recommendations.trim();
    }

    try {
      setSubmitting(true);

      await api.post('/sustainability-reports', payload);
      await fetchReports();

      setForm(INITIAL_FORM);
      setSuccess('Sustainability report submitted successfully.');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to submit the sustainability report.',
      );
    } finally {
      setSubmitting(false);
    }
  }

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Sustainability Reports
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Record and review environmental and resource-management reports for
          Mwangaza Court.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {Array.isArray(error) ? error.join(', ') : error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          {success}
        </div>
      )}

      <section className="rounded-xl bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-800">
            Submit a Sustainability Report
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Record resource consumption, waste management, recycling, and
            sustainability activities.
          </p>
          {estateName && (
            <p className="mt-2 text-sm font-medium text-blue-700">
              Estate: {estateName}
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Report Title
              </label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                minLength={5}
                maxLength={150}
                placeholder="e.g. Quarterly Water Consumption Report"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Report Category
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
              >
                {CATEGORIES.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Quantity (optional)
              </label>
              <input
                type="number"
                name="quantity"
                value={form.quantity}
                onChange={handleChange}
                min="0"
                step="0.01"
                placeholder="e.g. 12500"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Measurement Unit (optional)
              </label>
              <input
                type="text"
                name="measurementUnit"
                value={form.measurementUnit}
                onChange={handleChange}
                maxLength={50}
                placeholder="e.g. litres, kWh, kg"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Reporting Period Start
              </label>
              <input
                type="date"
                name="reportingPeriodStart"
                value={form.reportingPeriodStart}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Reporting Period End
              </label>
              <input
                type="date"
                name="reportingPeriodEnd"
                value={form.reportingPeriodEnd}
                onChange={handleChange}
                required
                min={form.reportingPeriodStart || undefined}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Report Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                minLength={10}
                maxLength={3000}
                rows={4}
                placeholder="Describe the resource usage, environmental activity, findings, or results..."
                className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Actions Taken (optional)
              </label>
              <textarea
                name="actionsTaken"
                value={form.actionsTaken}
                onChange={handleChange}
                maxLength={2000}
                rows={3}
                placeholder="Describe measures already taken by estate management..."
                className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Recommendations (optional)
              </label>
              <textarea
                name="recommendations"
                value={form.recommendations}
                onChange={handleChange}
                maxLength={2000}
                rows={3}
                placeholder="Suggest improvements or future sustainability measures..."
                className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button
              type="submit"
              disabled={submitting || !estateId}
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Sustainability Report'}
            </button>
          </div>
        </form>
      </section>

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
            Simple sum across different measurement units. This is not a
            combined environmental measurement.
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4 sm:px-6">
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
                      className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {reports.map((report) => (
                  <tr key={report.id} className="align-top hover:bg-slate-50">
                    <td className="max-w-sm px-5 py-4">
                      <p className="font-medium text-slate-800">
                        {report.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {report.description}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {report.category?.replaceAll('_', ' ') || '—'}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {report.quantity != null
                        ? `${Number(report.quantity).toLocaleString('en-KE')} ${report.measurementUnit || ''}`
                        : 'Not recorded'}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                      {formatDate(report.reportingPeriodStart)}
                      {' – '}
                      {formatDate(report.reportingPeriodEnd)}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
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
      </section>

      {reports.length > 0 && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reports.map((report) => (
            <article
              key={report.id}
              className="min-w-0 rounded-xl bg-white p-5 shadow-sm"
            >
              <h3 className="break-words font-semibold text-slate-800">
                {report.title}
              </h3>

              <div className="mt-4">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Actions Taken
                </p>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-600">
                  {report.actionsTaken || 'No actions recorded.'}
                </p>
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Recommendations
                </p>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-600">
                  {report.recommendations || 'No recommendations recorded.'}
                </p>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

export default SustainabilityReportsPage;
