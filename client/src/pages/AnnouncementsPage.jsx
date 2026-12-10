
import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function AnnouncementsPage() {
  const { user } = useAuth();
  const isResident = user?.role === 'RESIDENT';

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchAnnouncements() {
      try {
        setLoading(true);
        setError('');

        const endpoint = isResident
          ? '/announcements'
          : '/announcements/management/all';

        const response = await api.get(endpoint);
        setAnnouncements(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load estate announcements.',
        );
      } finally {
        setLoading(false);
      }
    }

    fetchAnnouncements();
  }, [isResident]);

  const published = announcements.filter(
    (announcement) => announcement.published,
  ).length;

  const drafts = announcements.filter(
    (announcement) => !announcement.published,
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Estate Announcements
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          {isResident
            ? 'Stay informed about important notices and updates from estate management.'
            : 'View published notices and draft announcements for residents.'}
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-100 p-4 text-sm text-red-700">
          {Array.isArray(error) ? error.join(', ') : error}
        </div>
      )}

      {!isResident && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: 'Total Announcements', value: announcements.length },
            { label: 'Published', value: published },
            { label: 'Drafts', value: drafts },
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
      )}

      <div className="space-y-4">
        {loading ? (
          <div className="rounded-xl bg-white p-6 text-sm text-slate-500 shadow-sm">
            Loading announcements...
          </div>
        ) : announcements.length === 0 ? (
          <div className="rounded-xl bg-white p-6 text-sm text-slate-500 shadow-sm">
            No published announcements are currently available.
          </div>
        ) : (
          announcements.map((announcement) => (
            <article
              key={announcement.id}
              className="rounded-xl bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-slate-800">
                    {announcement.title}
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Posted{' '}
                    {new Date(announcement.createdAt).toLocaleDateString('en-KE')}
                  </p>
                </div>

                {!isResident && (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      announcement.published
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {announcement.published ? 'Published' : 'Draft'}
                  </span>
                )}
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">
                {announcement.content}
              </p>

              {!isResident && (
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="text-xs text-slate-500">
                    Announcement #{announcement.id}
                  </p>
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}

export default AnnouncementsPage;
