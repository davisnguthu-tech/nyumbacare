
import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function getNairobiDate() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Nairobi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function formatDate(value) {
  if (!value) return '—';

  return new Date(value).toLocaleDateString('en-KE', {
    timeZone: 'Africa/Nairobi',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatTime(value) {
  if (!value) return '—';

  return new Date(value).toLocaleTimeString('en-KE', {
    timeZone: 'Africa/Nairobi',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function BookingsPage() {
  const { user } = useAuth();

  const isResident = user?.role === 'RESIDENT';
  const canReview =
    user?.role === 'ESTATE_MANAGER' || user?.role === 'ADMIN';

  const [bookings, setBookings] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [reviewingId, setReviewingId] = useState(null);

  const [form, setForm] = useState({
    facilityId: '',
    bookingDate: getNairobiDate(),
    startTime: '',
    endTime: '',
    purpose: '',
    attendees: '1',
  });

  async function loadBookings() {
    const response = await api.get('/bookings');
    setBookings(response.data);
  }

  useEffect(() => {
    async function fetchPageData() {
      try {
        setError('');

        const bookingResponse = await api.get('/bookings');
        setBookings(bookingResponse.data);

        if (isResident) {
          const facilityResponse = await api.get('/facilities');

          setFacilities(
            facilityResponse.data.filter(
              (facility) => facility.requiresBooking,
            ),
          );
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Unable to load facility bookings.',
        );
      } finally {
        setLoading(false);
      }
    }

    fetchPageData();
  }, [isResident]);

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

    if (!form.facilityId) {
      setError('Please select a facility.');
      return;
    }

    if (!form.startTime || !form.endTime) {
      setError('Please enter both a start time and an end time.');
      return;
    }

    if (form.endTime <= form.startTime) {
      setError('The end time must be later than the start time.');
      return;
    }

    try {
      setSubmitting(true);

      await api.post('/bookings', {
        facilityId: Number(form.facilityId),
        bookingDate: form.bookingDate,
        startTime: `${form.bookingDate}T${form.startTime}:00+03:00`,
        endTime: `${form.bookingDate}T${form.endTime}:00+03:00`,
        purpose: form.purpose.trim(),
        attendees: Number(form.attendees),
      });

      setSuccess(
        'Your booking request has been submitted successfully.',
      );

      setForm({
        facilityId: '',
        bookingDate: getNairobiDate(),
        startTime: '',
        endTime: '',
        purpose: '',
        attendees: '1',
      });

      await loadBookings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to submit your booking request.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel(bookingId) {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?',
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');

    try {
      setCancellingId(bookingId);

      await api.patch(`/bookings/${bookingId}/cancel`);

      setSuccess('Your booking has been cancelled.');

      await loadBookings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to cancel this booking.',
      );
    } finally {
      setCancellingId(null);
    }
  }

  async function handleReview(bookingId, status) {
    const action = status === 'APPROVED' ? 'approve' : 'reject';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this booking?`,
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');

    try {
      setReviewingId(bookingId);

      await api.patch(`/bookings/${bookingId}/review`, {
        status,
      });

      setSuccess(
        status === 'APPROVED'
          ? 'Booking approved successfully.'
          : 'Booking rejected successfully.',
      );

      await loadBookings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to ${action} this booking.`,
      );
    } finally {
      setReviewingId(null);
    }
  }

  const summaryCards = [
    { label: 'Total Bookings', value: bookings.length },
    { label: 'Pending', value: pending },
    { label: 'Approved', value: approved },
    { label: 'Rejected', value: rejected },
    { label: 'Cancelled', value: cancelled },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          {isResident ? 'My Facility Bookings' : 'Facility Bookings'}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          {isResident
            ? 'Request reservations for shared estate facilities and track their status.'
            : "Monitor residents' shared facility reservations."}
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {summaryCards.map((item) => (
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

      {isResident && (
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-slate-800">
              Request a Facility Booking
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Complete the details below to request a reservation.
            </p>
          </div>

          {facilities.length === 0 && !loading ? (
            <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
              There are currently no facilities that require advance booking.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="facilityId"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Facility
                  </label>

                  <select
                    id="facilityId"
                    name="facilityId"
                    value={form.facilityId}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">Select a facility</option>

                    {facilities.map((facility) => (
                      <option key={facility.id} value={facility.id}>
                        {facility.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="bookingDate"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Booking Date
                  </label>

                  <input
                    id="bookingDate"
                    name="bookingDate"
                    type="date"
                    min={getNairobiDate()}
                    value={form.bookingDate}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="startTime"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Start Time
                  </label>

                  <input
                    id="startTime"
                    name="startTime"
                    type="time"
                    value={form.startTime}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="endTime"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    End Time
                  </label>

                  <input
                    id="endTime"
                    name="endTime"
                    type="time"
                    value={form.endTime}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="attendees"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Number of Attendees
                  </label>

                  <input
                    id="attendees"
                    name="attendees"
                    type="number"
                    min="1"
                    step="1"
                    value={form.attendees}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="purpose"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Purpose of Booking
                  </label>

                  <textarea
                    id="purpose"
                    name="purpose"
                    rows="3"
                    minLength="5"
                    maxLength="500"
                    value={form.purpose}
                    onChange={handleChange}
                    required
                    placeholder="Briefly explain why you need the facility."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || facilities.length === 0}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Booking Request'}
              </button>
            </form>
          )}
        </div>
      )}

      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-800">
            {isResident ? 'My Booking Records' : 'Booking Records'}
          </h2>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-slate-500">
            Loading facility bookings...
          </p>
        ) : bookings.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            {isResident
              ? 'You have not made any facility bookings yet.'
              : 'No facility bookings found.'}
          </p>
        ) : isResident ? (
          <div className="divide-y divide-slate-100">
            {bookings.map((booking) => (
              <div key={booking.id} className="space-y-3 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-800">
                      {booking.facility?.name || 'Facility'}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Booking date: {formatDate(booking.bookingDate)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(booking.status)}`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
                  <div>
                    <p className="text-slate-500">Start</p>
                    <p className="font-medium text-slate-700">
                      {formatTime(booking.startTime)}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">End</p>
                    <p className="font-medium text-slate-700">
                      {formatTime(booking.endTime)}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">Attendees</p>
                    <p className="font-medium text-slate-700">
                      {booking.attendees}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">Purpose</p>
                    <p className="font-medium text-slate-700">
                      {booking.purpose}
                    </p>
                  </div>
                </div>

                {booking.status === 'PENDING' ||
                booking.status === 'APPROVED' ? (
                  <button
                    type="button"
                    onClick={() => handleCancel(booking.id)}
                    disabled={cancellingId === booking.id}
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                  >
                    {cancellingId === booking.id
                      ? 'Cancelling...'
                      : 'Cancel Booking'}
                  </button>
                ) : null}
              </div>
            ))}
          </div>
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
                  {canReview && (
                    <th className="px-6 py-3">Actions</th>
                  )}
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
                      {formatDate(booking.bookingDate)}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {formatTime(booking.startTime)}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {formatTime(booking.endTime)}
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

                    {canReview && (
                      <td className="px-6 py-4">
                        {booking.status === 'PENDING' ? (
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleReview(booking.id, 'APPROVED')
                              }
                              disabled={reviewingId !== null}
                              className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {reviewingId === booking.id
                                ? 'Processing...'
                                : 'Approve'}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleReview(booking.id, 'REJECTED')
                              }
                              disabled={reviewingId !== null}
                              className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {reviewingId === booking.id
                                ? 'Processing...'
                                : 'Reject'}
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            No action required
                          </span>
                        )}
                      </td>
                    )}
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
