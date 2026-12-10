
import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function AnnouncementsPage() {
  const { user } = useAuth();

  const isResident = user?.role === 'RESIDENT';
  const canManage =
    user?.role === 'ESTATE_MANAGER' || user?.role === 'ADMIN';

  const [announcements, setAnnouncements] = useState([]);
  const [estateId, setEstateId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [published, setPublished] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingContent, setEditingContent] = useState('');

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

  useEffect(() => {
    fetchAnnouncements();
  }, [isResident]);

  useEffect(() => {
    if (!canManage) return;

    async function fetchEstateId() {
      try {
        const response = await api.get('/buildings');
        const firstBuilding = response.data?.[0];

        if (firstBuilding?.estate?.id) {
          setEstateId(firstBuilding.estate.id);
        } else {
          setError('Unable to identify the estate for this announcement.');
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to retrieve estate information.',
        );
      }
    }

    fetchEstateId();
  }, [canManage]);

  const publishedCount = announcements.filter(
    (announcement) => announcement.published,
  ).length;

  const draftsCount = announcements.filter(
    (announcement) => !announcement.published,
  ).length;

  function clearMessages() {
    setError('');
    setSuccess('');
  }

  async function handleCreate(event) {
    event.preventDefault();
    clearMessages();

    if (!estateId) {
      setError('Estate information is not available. Please try again.');
      return;
    }

    if (title.trim().length < 5 || title.trim().length > 150) {
      setError('The title must contain between 5 and 150 characters.');
      return;
    }

    if (content.trim().length < 10 || content.trim().length > 5000) {
      setError('The message must contain between 10 and 5,000 characters.');
      return;
    }

    try {
      setSaving(true);

      await api.post('/announcements', {
        title: title.trim(),
        content: content.trim(),
        published,
        estateId,
      });

      setTitle('');
      setContent('');
      setPublished(false);

      setSuccess(
        published
          ? 'Announcement published successfully.'
          : 'Announcement saved as a draft successfully.',
      );

      await fetchAnnouncements();
    } catch (err) {
      setError(
        Array.isArray(err.response?.data?.message)
          ? err.response.data.message.join(', ')
          : err.response?.data?.message ||
            'Unable to create announcement.',
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditing(announcement) {
    clearMessages();
    setEditingId(announcement.id);
    setEditingTitle(announcement.title);
    setEditingContent(announcement.content);
  }

  function cancelEditing() {
    setEditingId(null);
    setEditingTitle('');
    setEditingContent('');
  }

  async function handleUpdate(id) {
    clearMessages();

    if (editingTitle.trim().length < 5 || editingTitle.trim().length > 150) {
      setError('The title must contain between 5 and 150 characters.');
      return;
    }

    if (
      editingContent.trim().length < 10 ||
      editingContent.trim().length > 5000
    ) {
      setError('The message must contain between 10 and 5,000 characters.');
      return;
    }

    try {
      setSaving(true);

      await api.patch(`/announcements/${id}`, {
        title: editingTitle.trim(),
        content: editingContent.trim(),
      });

      cancelEditing();
      setSuccess('Announcement updated successfully.');
      await fetchAnnouncements();
    } catch (err) {
      setError(
        Array.isArray(err.response?.data?.message)
          ? err.response.data.message.join(', ')
          : err.response?.data?.message ||
            'Unable to update announcement.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function togglePublication(announcement) {
    clearMessages();

    try {
      setSaving(true);

      await api.patch(`/announcements/${announcement.id}`, {
        published: !announcement.published,
      });

      setSuccess(
        announcement.published
          ? 'Announcement moved to drafts.'
          : 'Announcement published successfully.',
      );

      await fetchAnnouncements();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to change announcement publication status.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(announcement) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${announcement.title}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    clearMessages();

    try {
      setSaving(true);

      await api.delete(`/announcements/${announcement.id}`);

      setSuccess('Announcement deleted successfully.');
      await fetchAnnouncements();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete announcement.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Estate Announcements
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          {isResident
            ? 'Stay informed about important notices and updates from estate management.'
            : canManage
              ? 'Create, publish and manage important notices for estate residents.'
              : 'View estate announcements.'}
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

      {canManage && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: 'Total Announcements', value: announcements.length },
              { label: 'Published', value: publishedCount },
              { label: 'Drafts', value: draftsCount },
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

          <form
            onSubmit={handleCreate}
            className="space-y-4 rounded-xl bg-white p-6 shadow-sm"
          >
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Create New Announcement
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Prepare a notice for residents of Mwangaza Court.
              </p>
            </div>

            <div>
              <label
                htmlFor="announcement-title"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Announcement Title
              </label>
              <input
                id="announcement-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                minLength={5}
                maxLength={150}
                required
                placeholder="e.g. Scheduled Water Supply Interruption"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              <p className="mt-1 text-right text-xs text-slate-400">
                {title.length}/150 characters
              </p>
            </div>

            <div>
              <label
                htmlFor="announcement-content"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Announcement Message
              </label>
              <textarea
                id="announcement-content"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                minLength={10}
                maxLength={5000}
                required
                rows={5}
                placeholder="Enter the full announcement message for residents..."
                className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              <p className="mt-1 text-right text-xs text-slate-400">
                {content.length}/5000 characters
              </p>
            </div>

            <label className="flex items-start gap-3 rounded-lg bg-slate-50 p-4">
              <input
                type="checkbox"
                checked={published}
                onChange={(event) => setPublished(event.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300"
              />
              <span>
                <span className="block text-sm font-medium text-slate-700">
                  Publish immediately
                </span>
                <span className="mt-1 block text-xs text-slate-500">
                  {published
                    ? 'Residents will be able to see this announcement immediately.'
                    : 'Save as a draft. Residents will not see it until published.'}
                </span>
              </span>
            </label>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving || !estateId}
                className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : published
                    ? 'Publish Announcement'
                    : 'Save as Draft'}
              </button>
            </div>
          </form>
        </>
      )}

      <div className="space-y-4">
        {canManage && (
          <h2 className="text-lg font-semibold text-slate-800">
            Manage Announcements
          </h2>
        )}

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
              {editingId === announcement.id ? (
                <div className="space-y-4">
                  <h3 className="font-semibold text-slate-800">
                    Edit Announcement
                  </h3>

                  <input
                    type="text"
                    value={editingTitle}
                    onChange={(event) => setEditingTitle(event.target.value)}
                    maxLength={150}
                    minLength={5}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm"
                  />

                  <textarea
                    value={editingContent}
                    onChange={(event) => setEditingContent(event.target.value)}
                    maxLength={5000}
                    minLength={10}
                    rows={5}
                    className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-sm"
                  />

                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={cancelEditing}
                      disabled={saving}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdate(announcement.id)}
                      disabled={saving}
                      className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              ) : (
                <>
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

                    {canManage && (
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

                  {canManage && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <p className="text-xs text-slate-500">
                        Announcement #{announcement.id}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => startEditing(announcement)}
                          disabled={saving}
                          className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => togglePublication(announcement)}
                          disabled={saving}
                          className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                        >
                          {announcement.published ? 'Unpublish' : 'Publish'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(announcement)}
                          disabled={saving}
                          className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}

export default AnnouncementsPage;
