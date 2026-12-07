import { useEffect, useState } from 'react';
import api from '../services/api';

function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchBookings() {
      try {
        const response = await api.get('/bookings');
        setBookings(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load facility bookings.',
        );
      } finally {
        setLoading(false);
      }
    }

    fetchBookings();
  }, []);

  const pending = bookings.filter(
    (booking) => booking.status === 'PENDING',
  ).length;

  const approved = bookings.filter(
    (booking) => booking.status === 'APPROVED',
  ).length;

  const rejected = bookings.filter(
    (booking) => booking.status === 'REJECTED',
  ).length;

  const cancelled = bookings.filter(
    (booking) => booking.status === 'CANCELLED',
  ).length;

  function statusStyle(status) {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      APPROVED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
      CANCELLED: 'bg-slate-100 text-slate-700',
    };

    return styles[status] || 'bg-slate-100 text-slate-700';
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Facility Bookings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor residents' shared facility reservations.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-100 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Total Bookings', value: bookings.length },
          { label: 'Pending', value: pending },
          { label: 'Approved', value: approved },
          { label: 'Rejected', value: rejected },
          { label: 'Cancelled', value: cancelled },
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
            Booking Records
          </h2>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-slate-500">
            Loading facility bookings...
          </p>
        ) : bookings.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No facility bookings found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Resident</th>
                  <th className="px-6 py-3">Facility</th>
                  <th className="px-6 py-3">Booking Date</th>
                  <th className="px-6 py-3">Start Time</th>
                  <th className="px-6 py-3">End Time</th>
                  <th className="px-6 py-3">Attendees</th>
                  <th className="px-6 py-3">Purpose</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="px-6 py-4 text-slate-700">
                      {booking.resident?.fullName || '—'}
                    </td>

                    <td className="px-6 py-4 font-medium text-slate-800">
                      {booking.facility?.name || '—'}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {new Date(booking.bookingDate).toLocaleDateString('en-KE')}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {booking.startTime}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {booking.endTime}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {booking.attendees}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {booking.purpose}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(booking.status)}`}
                      >
                        {booking.status}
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

export default BookingsPage;