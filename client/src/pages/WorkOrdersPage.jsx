import { useEffect, useState } from 'react';
import api from '../services/api';

function WorkOrdersPage() {
  const [workOrders, setWorkOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchWorkOrders() {
      try {
        const response = await api.get('/work-orders');
        setWorkOrders(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load work orders.',
        );
      } finally {
        setLoading(false);
      }
    }

    fetchWorkOrders();
  }, []);

  const completed = workOrders.filter(
    (order) => order.maintenanceRequest?.status === 'COMPLETED',
  ).length;

  const assigned = workOrders.filter(
    (order) => order.maintenanceRequest?.status === 'ASSIGNED',
  ).length;

  const inProgress = workOrders.filter(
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Work Orders
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor technician assignments and maintenance work.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-100 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Work Orders', value: workOrders.length },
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
            Technician Work Orders
          </h2>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-slate-500">
            Loading work orders...
          </p>
        ) : workOrders.length === 0 ? (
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
                  <th className="px-6 py-3">Unit</th>
                  <th className="px-6 py-3">Technician</th>
                  <th className="px-6 py-3">Assigned Date</th>
                  <th className="px-6 py-3">Completed Date</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {workOrders.map((order) => {
                  const status = order.maintenanceRequest?.status;

                  return (
                    <tr key={order.id}>
                      <td className="px-6 py-4 font-medium text-slate-800">
                        #{order.id}
                      </td>

                      <td className="px-6 py-4 text-slate-700">
                        {order.maintenanceRequest?.title || '—'}
                      </td>

                      <td className="px-6 py-4 text-slate-700">
                        {order.maintenanceRequest?.unit?.unitNumber || '—'}
                      </td>

                      <td className="px-6 py-4 text-slate-700">
                        {order.technician?.email || '—'}
                      </td>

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