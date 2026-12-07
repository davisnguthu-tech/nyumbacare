import { useEffect, useState } from 'react';
import api from '../services/api';

function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchAnnouncements() {
      try {
        const response = await api.get('/announcements/management/all');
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
  }, []);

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
          View published notices and draft announcements for residents.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-100 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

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

      <div className="space-y-4">
        {loading ? (
          <div className="rounded-xl bg-white p-6 text-sm text-slate-500 shadow-sm">
            Loading announcements...
          </div>
        ) : announcements.length === 0 ? (
          <div className="rounded-xl bg-white p-6 text-sm text-slate-500 shadow-sm">
            No announcements found.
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
                    Posted {new Date(announcement.createdAt).toLocaleDateString('en-KE')}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    announcement.published
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {announcement.published ? 'Published' : 'Draft'}
                </span>
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">
                {announcement.content}
              </p>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-xs text-slate-500">
                  Announcement #{announcement.id}
                </p>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}

export default AnnouncementsPage;