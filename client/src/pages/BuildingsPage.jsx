import { useEffect, useState } from 'react';

import api from '../services/api';

function BuildingsPage() {
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchBuildings() {
      try {
        const response = await api.get('/buildings');
        setBuildings(response.data);
      } catch (error) {
        setError(
          error.response?.data?.message ||
          'Unable to load buildings.',
        );
      } finally {
        setLoading(false);
      }
    }

    fetchBuildings();
  }, []);

  if (loading) {
    return <p className="text-slate-600">Loading buildings...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Buildings
        </h1>

        <p className="mt-1 text-slate-500">
          View and manage buildings within Mwangaza Court.
        </p>
      </div>

      {buildings.length === 0 ? (
        <div className="rounded-xl bg-white p-6 text-slate-500 shadow-sm">
          No buildings have been registered yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {buildings.map((building) => (
            <div
              key={building.id}
              className="rounded-xl bg-white p-6 shadow-sm"
            >
              <h2 className="text-lg font-bold text-slate-800">
                {building.name}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                {building.estate?.name || 'Mwangaza Court'}
              </p>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-sm text-slate-500">
                  Number of units
                </p>

                <p className="mt-1 text-2xl font-bold text-blue-800">
                  {building._count?.units ?? 0}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BuildingsPage;