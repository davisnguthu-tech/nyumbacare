
import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const categories = [
  { value: 'PLUMBING', label: 'Plumbing' },
  { value: 'ELECTRICAL', label: 'Electrical' },
  { value: 'STRUCTURAL', label: 'Structural' },
  { value: 'CARPENTRY', label: 'Carpentry' },
  { value: 'CLEANING', label: 'Cleaning' },
  { value: 'OTHER', label: 'Other' },
];

function MaintenancePage() {
  const { user } = useAuth();
  const isResident = user?.role === 'RESIDENT';

  const [requests, setRequests] = useState([]);
  const [activeAssignment, setActiveAssignment] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'PLUMBING',
  });

  useEffect(() => {
    async function loadPage() {
      setLoading(true);
      setError('');

      try {
        if (isResident) {
          const response = await api.get('/residents/me');
          const assignment = response.data.unitAssignments?.[0];

          setActiveAssignment(assignment || null);
        } else {
          const response = await api.get('/maintenance');
          setRequests(response.data);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load maintenance information.',
        );
      } finally {
        setLoading(false);
      }
    }

    loadPage();
  }, [isResident]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const unitId = Number(
        activeAssignment?.unitId || activeAssignment?.unit?.id,
      );

      if (!unitId) {
        throw new Error('Your account does not have an active unit assignment.');
      }

      await api.post('/maintenance', {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        unitId,
      });

      setForm({
        title: '',
        description: '',
        category: 'PLUMBING',
      });

      setSuccess(
        'Your maintenance request has been submitted successfully.',
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to submit your maintenance request.',
      );
    } finally {
      setSubmitting(false);
    }
  }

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

  if (loading) {
    return (
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">
          Loading maintenance information...
        </p>
      </div>
    );
  }

  if (isResident) {
    const unit = activeAssignment?.unit;
    const building = unit?.building;

    return (
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Report a Maintenance Issue
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Tell the estate management team about a repair or maintenance
            problem in your home.
          </p>
        </div>

        {error && (
          <div className="rounded-lg bg-red-100 p-4 text-sm text-red-700">
            {Array.isArray(error) ? error.join(', ') : error}
          </div>
        )}

        {success && (
          <div className="rounded-lg bg-green-100 p-4 text-sm text-green-800">
            {success}
          </div>
        )}

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-800">
            Your Registered Unit
          </h2>

          {activeAssignment ? (
            <div className="mt-3 rounded-lg bg-slate-50 p-4">
              <p className="font-medium text-slate-800">
                {unit?.unitNumber || 'Unit information unavailable'}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {building?.name || 'Building information unavailable'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Occupancy: {activeAssignment.occupancyType || 'Registered'}
              </p>
            </div>
          ) : (
            <p className="mt-3 rounded-lg bg-yellow-50 p-4 text-sm text-yellow-800">
              No active unit assignment was found for your account.
              Please contact estate management before submitting a request.
            </p>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl bg-white p-6 shadow-sm"
        >
          <h2 className="font-semibold text-slate-800">
            Maintenance Request Details
          </h2>

          <div>
            <label
              htmlFor="title"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Issue Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              maxLength={120}
              required
              placeholder="e.g. Leaking kitchen tap"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="category"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Issue Category
            </label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Describe the Issue
            </label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              minLength={10}
              maxLength={2000}
              rows={5}
              required
              placeholder="Explain what happened, where the problem is, and when you first noticed it."
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            <p className="mt-1 text-xs text-slate-400">
              Minimum 10 characters. Maximum 2,000 characters.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting || !activeAssignment}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Maintenance Request'}
          </button>
        </form>
      </div>
    );
  }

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
          {Array.isArray(error) ? error.join(', ') : error}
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

        {requests.length === 0 ? (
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
