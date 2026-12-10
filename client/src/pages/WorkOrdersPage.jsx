
import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function WorkOrdersPage() {
  const { user } = useAuth();

  const [workOrders, setWorkOrders] = useState([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [completionNotes, setCompletionNotes] = useState({});

  const [maintenanceRequestId, setMaintenanceRequestId] = useState('');
  const [technicianId, setTechnicianId] = useState('');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const canAssign = ['ESTATE_MANAGER', 'ADMIN'].includes(user?.role);
  const isTechnician = user?.role === 'TECHNICIAN';

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const requests = [api.get('/work-orders')];

      if (canAssign) {
        requests.push(
          api.get('/maintenance'),
          api.get('/auth/technicians'),
        );
      }

      const responses = await Promise.all(requests);

      setWorkOrders(responses[0].data);

      if (canAssign) {
        setMaintenanceRequests(responses[1].data);
        setTechnicians(responses[2].data);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load work orders.',
      );
    } finally {
      setLoading(false);
    }
  }, [canAssign]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const visibleWorkOrders = isTechnician
    ? workOrders.filter(
        (order) => order.technicianId === user?.id,
      )
    : workOrders;

  const availableRequests = maintenanceRequests.filter(
    (request) =>
      !request.workOrder &&
      request.status !== 'COMPLETED',
  );

  const completed = visibleWorkOrders.filter(
    (order) => order.maintenanceRequest?.status === 'COMPLETED',
  ).length;

  const assigned = visibleWorkOrders.filter(
    (order) => order.maintenanceRequest?.status === 'ASSIGNED',
  ).length;

  const inProgress = visibleWorkOrders.filter(
    (order) => order.maintenanceRequest?.status === 'IN_PROGRESS',
  ).length;

  function statusStyle(status) {
    const styles = {
      ASSIGNED: 'bg-purple-100 text-purple-800',
      IN_PROGRESS: 'bg-orange-100 text-orange-800',
      COMPLETED: 'bg-green-100 text-green-800',
    };

    return styles[status] || 'bg-slate-100 text-slate-700';
  }

  async function handleAssign(event) {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!maintenanceRequestId || !technicianId) {
      setError('Please select a maintenance request and technician.');
      return;
    }

    setSubmitting(true);

    try {
      await api.post('/work-orders', {
        maintenanceRequestId: Number(maintenanceRequestId),
        technicianId: Number(technicianId),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      });

      setMaintenanceRequestId('');
      setTechnicianId('');
      setNotes('');
      setSuccess('Technician assigned successfully.');

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to assign the technician.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStart(orderId) {
    setError('');
    setSuccess('');
    setActionLoading(orderId);

    try {
      await api.patch(`/work-orders/${orderId}/start`);

      setSuccess('Work started successfully.');
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to start this work order.',
      );
    } finally {
      setActionLoading(null);
    }
  }

  async function handleComplete(orderId) {
    setError('');
    setSuccess('');
    setActionLoading(orderId);

    try {
      const workNotes = completionNotes[orderId]?.trim();

      await api.patch(
        `/work-orders/${orderId}/complete`,
        workNotes ? { notes: workNotes } : {},
      );

      setCompletionNotes((current) => ({
        ...current,
        [orderId]: '',
      }));

      setSuccess('Work order completed successfully.');
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to complete this work order.',
      );
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          {isTechnician ? 'My Work Orders' : 'Work Orders'}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          {isTechnician
            ? 'View your assigned maintenance tasks and update their progress.'
            : 'Monitor technician assignments and maintenance work.'}
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-100 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-100 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {canAssign && (
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">
            Assign a Technician
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Select an outstanding maintenance request and assign it to a registered technician.
          </p>

          <form onSubmit={handleAssign} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="maintenanceRequest"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Maintenance Request
              </label>

              <select
                id="maintenanceRequest"
                value={maintenanceRequestId}
                onChange={(event) => setMaintenanceRequestId(event.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Select a maintenance request</option>

                {availableRequests.map((request) => (
                  <option key={request.id} value={request.id}>
                    #{request.id} - {request.title} |{' '}
                    {request.unit?.unitNumber || 'No unit'} |{' '}
                    {request.resident?.fullName || 'Unknown resident'}
                  </option>
                ))}
              </select>

              {availableRequests.length === 0 && (
                <p className="mt-1 text-xs text-slate-500">
                  There are currently no unassigned maintenance requests.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="technician"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Technician
              </label>

              <select
                id="technician"
                value={technicianId}
                onChange={(event) => setTechnicianId(event.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Select a technician</option>

                {technicians.map((technician) => (
                  <option key={technician.id} value={technician.id}>
                    {technician.email}
                  </option>
                ))}
              </select>

              {technicians.length === 0 && (
                <p className="mt-1 text-xs text-slate-500">
                  No registered technicians were found.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="notes"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Instructions for Technician (Optional)
              </label>

              <textarea
                id="notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                maxLength={1000}
                rows={3}
                placeholder="Add instructions or details about the maintenance work..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={
                submitting ||
                loading ||
                availableRequests.length === 0 ||
                technicians.length === 0
              }
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Assigning...' : 'Assign Technician'}
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Work Orders', value: visibleWorkOrders.length },
          { label: 'Assigned', value: assigned },
          { label: 'In Progress', value: inProgress },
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
            {isTechnician ? 'Assigned Tasks' : 'Technician Work Orders'}
          </h2>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-slate-500">
            Loading work orders...
          </p>
        ) : visibleWorkOrders.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No work orders found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Work Order</th>
                  <th className="px-6 py-3">Maintenance Request</th>
                  <th className="px-6 py-3">Resident</th>
                  <th className="px-6 py-3">Unit</th>
                  {!isTechnician && (
                    <th className="px-6 py-3">Technician</th>
                  )}
                  <th className="px-6 py-3">Assigned Date</th>
                  <th className="px-6 py-3">Completed Date</th>
                  <th className="px-6 py-3">Status</th>
                  {isTechnician && (
                    <th className="px-6 py-3">Actions</th>
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {visibleWorkOrders.map((order) => {
                  const status = order.maintenanceRequest?.status;

                  return (
                    <tr key={order.id}>
                      <td className="px-6 py-4 font-medium text-slate-800">
                        #{order.id}
                      </td>

                      <td className="px-6 py-4 text-slate-700">
                        <div className="font-medium">
                          {order.maintenanceRequest?.title || '—'}
                        </div>
                        {order.notes && (
                          <p className="mt-1 max-w-xs text-xs text-slate-500">
                            {order.notes}
                          </p>
                        )}
                      </td>

                      <td className="px-6 py-4 text-slate-700">
                        {order.maintenanceRequest?.resident?.fullName || '—'}
                      </td>

                      <td className="px-6 py-4 text-slate-700">
                        {order.maintenanceRequest?.unit?.unitNumber || '—'}
                      </td>

                      {!isTechnician && (
                        <td className="px-6 py-4 text-slate-700">
                          {order.technician?.email || '—'}
                        </td>
                      )}

                      <td className="px-6 py-4 text-slate-600">
                        {new Date(order.assignedAt).toLocaleDateString('en-KE')}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {order.completedAt
                          ? new Date(order.completedAt).toLocaleDateString('en-KE')
                          : '—'}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(status)}`}
                        >
                          {status?.replaceAll('_', ' ') || 'UNKNOWN'}
                        </span>
                      </td>

                      {isTechnician && (
                        <td className="min-w-64 px-6 py-4">
                          {status === 'ASSIGNED' && (
                            <button
                              type="button"
                              onClick={() => handleStart(order.id)}
                              disabled={actionLoading === order.id}
                              className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                              {actionLoading === order.id
                                ? 'Starting...'
                                : 'Start Work'}
                            </button>
                          )}

                          {status === 'IN_PROGRESS' && (
                            <div className="space-y-2">
                              <textarea
                                value={completionNotes[order.id] || ''}
                                onChange={(event) =>
                                  setCompletionNotes((current) => ({
                                    ...current,
                                    [order.id]: event.target.value,
                                  }))
                                }
                                rows={3}
                                maxLength={1000}
                                placeholder="Describe the repair and work completed..."
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                              />

                              <button
                                type="button"
                                onClick={() => handleComplete(order.id)}
                                disabled={actionLoading === order.id}
                                className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                              >
                                {actionLoading === order.id
                                  ? 'Completing...'
                                  : 'Complete Work'}
                              </button>
                            </div>
                          )}

                          {status === 'COMPLETED' && (
                            <span className="text-xs font-medium text-green-700">
                              Work completed
                            </span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default WorkOrdersPage;
