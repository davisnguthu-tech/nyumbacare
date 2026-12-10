
import { useEffect, useState } from 'react';

import api from '../services/api';

function OwnershipsPage() {
  const [ownerships, setOwnerships] = useState([]);
  const [residents, setResidents] = useState([]);
  const [units, setUnits] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [mode, setMode] = useState('register');
  const [ownerType, setOwnerType] = useState('existing');

  const [residentId, setResidentId] = useState('');
  const [unitId, setUnitId] = useState('');
  const [ownershipId, setOwnershipId] = useState('');
  const [startDate, setStartDate] = useState('');

  const [newOwner, setNewOwner] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
  });

  async function fetchData() {
    setError('');

    try {
      const [
        ownershipResponse,
        residentsResponse,
        unitsResponse,
      ] = await Promise.all([
        api.get('/ownerships'),
        api.get('/residents'),
        api.get('/units'),
      ]);

      setOwnerships(ownershipResponse.data);
      setResidents(residentsResponse.data);
      setUnits(unitsResponse.data);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          'Unable to load ownership management information.',
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  function formatDate(date) {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-KE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  const activeOwnerships = ownerships.filter(
    (ownership) => !ownership.endDate,
  );

  const activeCount = activeOwnerships.length;

  const unitsWithoutOwners = units.filter(
    (unit) =>
      !activeOwnerships.some(
        (ownership) => ownership.unitId === unit.id,
      ),
  );

  const selectedOwnership = activeOwnerships.find(
    (ownership) => String(ownership.id) === ownershipId,
  );

  const availableResidents = residents.filter(
    (resident) =>
      mode !== 'transfer' ||
      resident.id !== selectedOwnership?.residentId,
  );

  function handleNewOwnerChange(event) {
    const { name, value } = event.target;

    setNewOwner((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleModeChange(nextMode) {
    setMode(nextMode);
    setOwnerType('existing');
    setResidentId('');
    setUnitId('');
    setOwnershipId('');
    setStartDate('');

    setNewOwner({
      fullName: '',
      phone: '',
      email: '',
      password: '',
    });

    setFormError('');
    setSuccess('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setFormError('');
    setSuccess('');

    if (mode === 'register' && !unitId) {
      setFormError('Please select a residential unit.');
      return;
    }

    if (mode === 'transfer' && !ownershipId) {
      setFormError('Please select the ownership record to transfer.');
      return;
    }

    if (ownerType === 'existing' && !residentId) {
      setFormError('Please select a registered resident.');
      return;
    }

    if (ownerType === 'new') {
      if (!newOwner.fullName.trim()) {
        setFormError("Please enter the new owner's full name.");
        return;
      }

      if (!/^\+254[17]\d{8}$/.test(newOwner.phone.trim())) {
        setFormError(
          'Enter a valid Kenyan phone number, for example +254712345678.',
        );
        return;
      }

      if (
        Boolean(newOwner.email.trim()) !==
        Boolean(newOwner.password)
      ) {
        setFormError(
          'Enter both email and password to create a portal account, or leave both blank.',
        );
        return;
      }

      if (
        newOwner.password &&
        newOwner.password.length < 8
      ) {
        setFormError('The portal password must have at least 8 characters.');
        return;
      }
    }

    setSubmitting(true);

    try {
      let incomingResidentId = Number(residentId);

      // Register a new resident if the manager selected that option.
      if (ownerType === 'new') {
        const residentPayload = {
          fullName: newOwner.fullName.trim(),
          phone: newOwner.phone.trim(),
        };

        if (newOwner.email.trim()) {
          residentPayload.email = newOwner.email.trim();
          residentPayload.password = newOwner.password;
        }

        const residentResponse = await api.post(
          '/residents',
          residentPayload,
        );

        const createdResident =
          residentResponse.data.resident ||
          residentResponse.data;

        incomingResidentId = createdResident.id;

        if (!incomingResidentId) {
          throw new Error(
            'The new resident was registered, but their resident ID could not be retrieved.',
          );
        }
      }

      const payload = {
        residentId: incomingResidentId,
      };

      if (startDate) {
        payload.startDate = startDate;
      }

      if (mode === 'register') {
        await api.post('/ownerships', {
          ...payload,
          unitId: Number(unitId),
        });

        setSuccess(
          ownerType === 'new'
            ? 'New owner registered and property ownership created successfully.'
            : 'Property ownership registered successfully.',
        );
      } else {
        await api.post(
          `/ownerships/${ownershipId}/transfer`,
          payload,
        );

        setSuccess(
          ownerType === 'new'
            ? 'New owner registered and property ownership transferred successfully.'
            : 'Property ownership transferred successfully.',
        );
      }

      setResidentId('');
      setUnitId('');
      setOwnershipId('');
      setStartDate('');
      setOwnerType('existing');

      setNewOwner({
        fullName: '',
        phone: '',
        email: '',
        password: '',
      });

      await fetchData();
    } catch (error) {
      const message = error.response?.data?.message;

      setFormError(
        Array.isArray(message)
          ? message.join(', ')
          : message ||
              error.message ||
              'The ownership operation could not be completed.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <p className="text-slate-600">
        Loading ownership records...
      </p>
    );
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Property Ownership
        </h1>

        <p className="mt-1 text-slate-500">
          Register property owners, transfer ownership and view ownership history.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Ownership Records
          </p>

          <p className="mt-2 text-3xl font-bold text-blue-800">
            {ownerships.length}
          </p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Active Ownership Records
          </p>

          <p className="mt-2 text-3xl font-bold text-green-700">
            {activeCount}
          </p>
        </div>
      </div>

      <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800">
          Manage Property Ownership
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Register an owner for a unit or record a change of ownership.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => handleModeChange('register')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${
              mode === 'register'
                ? 'bg-blue-800 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Register Ownership
          </button>

          <button
            type="button"
            onClick={() => handleModeChange('transfer')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${
              mode === 'transfer'
                ? 'bg-blue-800 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Transfer Ownership
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {mode === 'register' ? (
            <div>
              <label
                htmlFor="unitId"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Residential Unit
              </label>

              <select
                id="unitId"
                value={unitId}
                onChange={(event) => setUnitId(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                required
              >
                <option value="">Select a unit</option>

                {unitsWithoutOwners.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.unitNumber} — {unit.building?.name || 'Building unavailable'}
                  </option>
                ))}
              </select>

              {unitsWithoutOwners.length === 0 && (
                <p className="mt-2 text-sm text-amber-700">
                  All units already have active ownership records.
                </p>
              )}
            </div>
          ) : (
            <div>
              <label
                htmlFor="ownershipId"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Current Ownership Record
              </label>

              <select
                id="ownershipId"
                value={ownershipId}
                onChange={(event) => setOwnershipId(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                required
              >
                <option value="">Select current ownership</option>

                {activeOwnerships.map((ownership) => (
                  <option key={ownership.id} value={ownership.id}>
                    {ownership.unit?.unitNumber} — {ownership.unit?.building?.name} — {ownership.resident?.fullName}
                  </option>
                ))}
              </select>

              {selectedOwnership && (
                <p className="mt-2 text-sm text-slate-500">
                  Current owner: {selectedOwnership.resident?.fullName}
                </p>
              )}

              {activeOwnerships.length === 0 && (
                <p className="mt-2 text-sm text-amber-700">
                  There are no active ownership records to transfer.
                </p>
              )}
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Incoming Property Owner
            </label>

            <div className="flex flex-wrap gap-5">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="radio"
                  name="ownerType"
                  value="existing"
                  checked={ownerType === 'existing'}
                  onChange={() => {
                    setOwnerType('existing');
                    setFormError('');
                  }}
                />
                Existing Registered Resident
              </label>

              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="radio"
                  name="ownerType"
                  value="new"
                  checked={ownerType === 'new'}
                  onChange={() => {
                    setOwnerType('new');
                    setResidentId('');
                    setFormError('');
                  }}
                />
                Register a New Owner
              </label>
            </div>
          </div>

          {ownerType === 'existing' ? (
            <div>
              <label
                htmlFor="residentId"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                {mode === 'register' ? 'Property Owner' : 'New Property Owner'}
              </label>

              <select
                id="residentId"
                value={residentId}
                onChange={(event) => setResidentId(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                required
              >
                <option value="">Select a registered resident</option>

                {availableResidents.map((resident) => (
                  <option key={resident.id} value={resident.id}>
                    {resident.fullName}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-4 rounded-lg border border-blue-100 bg-blue-50 p-4">
              <div>
                <h3 className="font-semibold text-slate-800">
                  New Owner Details
                </h3>

                <p className="mt-1 text-sm text-slate-600">
                  Enter the details of the person acquiring the property.
                </p>
              </div>

              <div>
                <label
                  htmlFor="newOwnerName"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Full Name
                </label>

                <input
                  id="newOwnerName"
                  name="fullName"
                  type="text"
                  value={newOwner.fullName}
                  onChange={handleNewOwnerChange}
                  placeholder="Enter full name"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="newOwnerPhone"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Kenyan Phone Number
                </label>

                <input
                  id="newOwnerPhone"
                  name="phone"
                  type="tel"
                  value={newOwner.phone}
                  onChange={handleNewOwnerChange}
                  placeholder="+254712345678"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                  required
                />

                <p className="mt-1 text-xs text-slate-500">
                  Use international format, for example +254712345678.
                </p>
              </div>

              <div className="border-t border-blue-200 pt-4">
                <h4 className="text-sm font-semibold text-slate-800">
                  Optional Resident Portal Account
                </h4>

                <p className="mt-1 text-xs text-slate-600">
                  Leave both fields blank if the owner does not need portal access.
                </p>
              </div>

              <div>
                <label
                  htmlFor="newOwnerEmail"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Email Address
                </label>

                <input
                  id="newOwnerEmail"
                  name="email"
                  type="email"
                  value={newOwner.email}
                  onChange={handleNewOwnerChange}
                  placeholder="owner@example.com"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </div>

              <div>
                <label
                  htmlFor="newOwnerPassword"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Portal Password
                </label>

                <input
                  id="newOwnerPassword"
                  name="password"
                  type="password"
                  value={newOwner.password}
                  onChange={handleNewOwnerChange}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="startDate"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              {mode === 'register' ? 'Ownership Start Date' : 'Transfer Date'}
            </label>

            <input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />

            <p className="mt-1 text-xs text-slate-500">
              Leave blank to use the current date.
            </p>
          </div>

          {formError && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {formError}
            </div>
          )}

          {success && (
            <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={
              submitting ||
              (ownerType === 'existing' && availableResidents.length === 0) ||
              (mode === 'register' && unitsWithoutOwners.length === 0) ||
              (mode === 'transfer' && activeOwnerships.length === 0)
            }
            className="rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? 'Saving...'
              : mode === 'register'
                ? 'Register Ownership'
                : 'Confirm Ownership Transfer'}
          </button>
        </form>
      </div>

      <div className="mb-4">
        <h2 className="text-lg font-bold text-slate-800">
          Ownership History
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Previous and current ownership records for residential units.
        </p>
      </div>

      {ownerships.length === 0 ? (
        <div className="rounded-xl bg-white p-6 text-slate-500 shadow-sm">
          No ownership records have been registered yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Owner</th>
                  <th className="px-5 py-4 font-semibold">Unit</th>
                  <th className="px-5 py-4 font-semibold">Building</th>
                  <th className="px-5 py-4 font-semibold">Start Date</th>
                  <th className="px-5 py-4 font-semibold">End Date</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {ownerships.map((ownership) => {
                  const isActive = !ownership.endDate;

                  return (
                    <tr key={ownership.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {ownership.resident?.fullName || '—'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {ownership.unit?.unitNumber || '—'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {ownership.unit?.building?.name || '—'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(ownership.startDate)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(ownership.endDate)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            isActive
                              ? 'bg-green-100 text-green-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {isActive ? 'Active' : 'Ended'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="mt-4 text-sm text-slate-500">
        Showing {ownerships.length} ownership records.
      </p>
    </div>
  );
}

export default OwnershipsPage;
