import { useEffect, useState } from 'react';

import api from '../services/api';

function UnitsPage() {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [buildingFilter, setBuildingFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  useEffect(() => {
    async function fetchUnits() {
      setLoading(true);
      setError('');

      try {
        const params = {};

        if (buildingFilter) params.buildingId = buildingFilter;
        if (statusFilter) params.status = statusFilter;
        if (typeFilter) params.unitType = typeFilter;

        const response = await api.get('/units', { params });
        setUnits(response.data);
      } catch (error) {
        setError(
          error.response?.data?.message ||
          'Unable to load residential units.',
        );
      } finally {
        setLoading(false);
      }
    }

    fetchUnits();
  }, [buildingFilter, statusFilter, typeFilter]);

  const statusStyles = {
    OCCUPIED: 'bg-green-100 text-green-700',
    VACANT: 'bg-blue-100 text-blue-700',
    UNDER_MAINTENANCE: 'bg-amber-100 text-amber-700',
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Residential Units
        </h1>

        <p className="mt-1 text-slate-500">
          View and filter residential units across Mwangaza Court.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 rounded-xl bg-white p-5 shadow-sm md:grid-cols-3">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Building
          </label>

          <select
            value={buildingFilter}
            onChange={(event) => setBuildingFilter(event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          >
            <option value="">All buildings</option>
            <option value="1">Block A - Kifaru</option>
            <option value="2">Block B - Twiga</option>
            <option value="3">Block C - Simba</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Occupancy status
          </label>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          >
            <option value="">All statuses</option>
            <option value="OCCUPIED">Occupied</option>
            <option value="VACANT">Vacant</option>
            <option value="UNDER_MAINTENANCE">Under maintenance</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Unit type
          </label>

          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          >
            <option value="">All unit types</option>
            <option value="BEDSITTER">Bedsitter</option>
            <option value="ONE_BEDROOM">One bedroom</option>
            <option value="TWO_BEDROOM">Two bedroom</option>
            <option value="THREE_BEDROOM">Three bedroom</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-slate-600">Loading residential units...</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : units.length === 0 ? (
        <div className="rounded-xl bg-white p-6 text-slate-500 shadow-sm">
          No units match the selected filters.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Unit</th>
                  <th className="px-5 py-4 font-semibold">Building</th>
                  <th className="px-5 py-4 font-semibold">Unit Type</th>
                  <th className="px-5 py-4 font-semibold">Floor</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {units.map((unit) => (
                  <tr key={unit.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {unit.unitNumber}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {unit.building?.name || '—'}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {unit.unitType?.replaceAll('_', ' ')}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {unit.floorNumber}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[unit.status] ||
                          'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {unit.status?.replaceAll('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && !error && (
        <p className="mt-4 text-sm text-slate-500">
          Showing {units.length} residential units.
        </p>
      )}
    </div>
  );
}

export default UnitsPage;