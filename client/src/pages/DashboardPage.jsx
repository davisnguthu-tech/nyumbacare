
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function DashboardPage() {
  const { user } = useAuth();

  const [overview, setOverview] = useState(null);
  const [profile, setProfile] = useState(null);
  const [maintenanceRequests, setMaintenanceRequests] = useState([]);
  const [environmentalReports, setEnvironmentalReports] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);
      setError('');

      try {
        if (user?.role === 'RESIDENT') {
          const [
            profileResponse,
            maintenanceResponse,
            environmentalResponse,
          ] = await Promise.all([
            api.get('/residents/me'),
            api.get('/maintenance/my-requests'),
            api.get('/environmental-reports/my-reports'),
          ]);

          setProfile(profileResponse.data);
          setMaintenanceRequests(maintenanceResponse.data);
          setEnvironmentalReports(environmentalResponse.data);
        } else if (user?.role === 'TECHNICIAN') {
          const response = await api.get('/work-orders');

          const assignedOrders = response.data.filter(
            (order) => order.technicianId === user.id,
          );

          setWorkOrders(assignedOrders);
        } else {
          const response = await api.get('/dashboard/overview');
          setOverview(response.data);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Unable to load dashboard information.',
        );
      } finally {
        setLoading(false);
      }
    }

    if (user?.role) {
      loadDashboard();
    } else {
      setLoading(false);
      setError('Unable to identify your account role. Please sign in again.');
    }
  }, [user]);

  function statusStyle(status) {
    const styles = {
      SUBMITTED: 'bg-yellow-100 text-yellow-800',
      REVIEWED: 'bg-blue-100 text-blue-800',
      ASSIGNED: 'bg-purple-100 text-purple-800',
      IN_PROGRESS: 'bg-orange-100 text-orange-800',
      COMPLETED: 'bg-green-100 text-green-800',
      UNDER_REVIEW: 'bg-blue-100 text-blue-800',
      ACTION_TAKEN: 'bg-orange-100 text-orange-800',
      RESOLVED: 'bg-green-100 text-green-800',
    };

    return styles[status] || 'bg-slate-100 text-slate-700';
  }

  if (loading) {
    return <p className="text-slate-600">Loading dashboard...</p>;
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-100 p-4 text-sm text-red-700">
        {Array.isArray(error) ? error.join(', ') : error}
      </div>
    );
  }

  // Resident dashboard
  if (user.role === 'RESIDENT') {
    const assignment = profile?.unitAssignments?.[0];
    const ownership = profile?.unitOwnerships?.[0];

    // An active occupancy assignment takes priority over ownership.
    const registeredUnitRecord = assignment || ownership;
    const unit = registeredUnitRecord?.unit;
    const building = unit?.building;

    const isOwnerNotOccupying = !assignment && Boolean(ownership);

    const monthlyRent = Number(assignment?.monthlyRent || 0);
    const serviceCharge = Number(unit?.monthlyServiceCharge || 0);
    const totalMonthlyCost = monthlyRent + serviceCharge;

    const completedMaintenance = maintenanceRequests.filter(
      (request) => request.status === 'COMPLETED',
    ).length;

    const activeMaintenance = maintenanceRequests.filter(
      (request) => request.status !== 'COMPLETED',
    ).length;

    const resolvedEnvironmental = environmentalReports.filter(
      (report) => report.status === 'RESOLVED',
    ).length;

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Welcome, {profile?.fullName || 'Resident'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Your NyumbaCare resident dashboard.
          </p>
        </div>

        {/* Resident Profile and Registered Residence */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">
            Your Resident Profile
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Personal Information
              </h3>

              <div className="mt-3 space-y-3">
                <div>
                  <p className="text-xs text-slate-500">Full Name</p>
                  <p className="font-medium text-slate-800">
                    {profile?.fullName || 'Not available'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Email Address</p>
                  <p className="break-all font-medium text-slate-800">
                    {profile?.user?.email || 'Not available'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Phone Number</p>
                  <p className="font-medium text-slate-800">
                    {profile?.phone || 'Not available'}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Registered Residence
              </h3>

              {assignment || ownership ? (
                <div className="mt-3 space-y-3">
                  <div>
                    <p className="text-xs text-slate-500">Unit Number</p>
                    <p className="text-xl font-bold text-blue-800">
                      {unit?.unitNumber || 'Not available'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Building</p>
                    <p className="font-medium text-slate-800">
                      {building?.name || 'Not available'}
                    </p>
                  </div>

                  {assignment ? (
                    <div>
                      <p className="text-xs text-slate-500">Occupancy Type</p>
                      <p className="font-medium text-slate-800">
                        {assignment.occupancyType || 'Registered'}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs text-slate-500">Ownership Status</p>
                      <p className="font-semibold text-blue-800">
                        OWNER – NOT OCCUPYING
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        You are registered as the owner of this unit but do not
                        currently occupy it.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="mt-3 text-sm text-yellow-700">
                  No active ownership or occupancy record was found. Please
                  contact estate management.
                </p>
              )}
            </div>
          </div>

          {/* Monthly Housing Costs: only for active occupants */}
          {assignment && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Monthly Housing Costs
              </h3>

              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Monthly Rent</p>
                  <p className="mt-1 text-lg font-bold text-slate-800">
                    KSh {monthlyRent.toLocaleString('en-KE')}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Service Charge</p>
                  <p className="mt-1 text-lg font-bold text-slate-800">
                    KSh {serviceCharge.toLocaleString('en-KE')}
                  </p>
                </div>

                <div className="rounded-lg bg-blue-50 p-4">
                  <p className="text-xs text-blue-700">
                    Total Monthly Cost
                  </p>
                  <p className="mt-1 text-lg font-bold text-blue-800">
                    KSh {totalMonthlyCost.toLocaleString('en-KE')}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Resident Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: 'Maintenance Requests',
              value: maintenanceRequests.length,
            },
            {
              title: 'Active Maintenance',
              value: activeMaintenance,
            },
            {
              title: 'Completed Maintenance',
              value: completedMaintenance,
            },
            {
              title: 'Environmental Reports',
              value: environmentalReports.length,
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-slate-500">{item.title}</p>
              <p className="mt-2 text-3xl font-bold text-blue-800">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            to="/maintenance"
            className="rounded-xl bg-blue-700 p-5 text-white shadow-sm transition hover:bg-blue-800"
          >
            <h2 className="font-semibold">Report a Maintenance Issue</h2>
            <p className="mt-2 text-sm text-blue-100">
              Report plumbing, electrical or other repair problems.
            </p>
          </Link>

          <Link
            to="/environmental-reports"
            className="rounded-xl bg-emerald-700 p-5 text-white shadow-sm transition hover:bg-emerald-800"
          >
            <h2 className="font-semibold">Report an Environmental Issue</h2>
            <p className="mt-2 text-sm text-emerald-100">
              Report waste, sanitation or other environmental concerns.
            </p>
          </Link>
        </div>

        {/* Recent Maintenance Requests */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-semibold text-slate-800">
              Recent Maintenance Requests
            </h2>
            <Link
              to="/my-requests"
              className="text-sm font-medium text-blue-700 hover:underline"
            >
              View my requests
            </Link>
          </div>

          {maintenanceRequests.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              You have not submitted any maintenance requests yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {maintenanceRequests.slice(0, 5).map((request) => (
                <div
                  key={request.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="font-medium text-slate-800">
                      {request.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {request.category?.replaceAll('_', ' ')}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(request.status)}`}
                  >
                    {request.status?.replaceAll('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Environmental Reports */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-semibold text-slate-800">
              Environmental Reports
            </h2>
            <span className="text-xs text-slate-500">
              {resolvedEnvironmental} resolved
            </span>
          </div>

          {environmentalReports.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              You have not submitted any environmental reports yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {environmentalReports.slice(0, 5).map((report) => (
                <div
                  key={report.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="font-medium text-slate-800">
                      {report.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {report.category?.replaceAll('_', ' ')}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(report.status)}`}
                  >
                    {report.status?.replaceAll('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Technician dashboard
  if (user.role === 'TECHNICIAN') {
    const inProgress = workOrders.filter(
      (order) => order.maintenanceRequest?.status === 'IN_PROGRESS',
    ).length;

    const assigned = workOrders.filter(
      (order) => order.maintenanceRequest?.status === 'ASSIGNED',
    ).length;

    const completed = workOrders.filter(
      (order) => order.maintenanceRequest?.status === 'COMPLETED',
    ).length;

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Technician Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review and track maintenance work assigned to you.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { title: 'Assigned Work', value: assigned },
            { title: 'In Progress', value: inProgress },
            { title: 'Completed', value: completed },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-slate-500">{item.title}</p>
              <p className="mt-2 text-3xl font-bold text-blue-800">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-semibold text-slate-800">
              Your Assigned Work Orders
            </h2>
            <Link
              to="/work-orders"
              className="text-sm font-medium text-blue-700 hover:underline"
            >
              View work orders
            </Link>
          </div>

          {workOrders.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No work orders have been assigned to you yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {workOrders.map((order) => (
                <div key={order.id} className="py-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-medium text-slate-800">
                      {order.maintenanceRequest?.title || 'Maintenance work'}
                    </p>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(order.maintenanceRequest?.status)}`}
                    >
                      {order.maintenanceRequest?.status?.replaceAll('_', ' ')}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    Unit: {order.maintenanceRequest?.unit?.unitNumber || 'Not specified'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {order.maintenanceRequest?.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Estate manager and administrator dashboard
  const statistics = [
    { title: 'Buildings', value: overview.buildings.total },
    { title: 'Total Units', value: overview.units.total },
    { title: 'Occupied Units', value: overview.units.occupied },
    { title: 'Vacant Units', value: overview.units.vacant },
    { title: 'Residents', value: overview.residents.total },
    { title: 'Maintenance Requests', value: overview.maintenance.total },
    { title: 'Facility Bookings', value: overview.bookings.total },
    {
      title: 'Environmental Reports',
      value: overview.environmentalReports.total,
    },
    {
      title: 'Sustainability Reports',
      value: overview.sustainabilityReports.total,
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Overview
        </h1>
        <p className="mt-1 text-slate-500">
          Welcome to your estate management dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {statistics.map((item) => (
          <div
            key={item.title}
            className="rounded-xl bg-white p-6 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">
              {item.title}
            </p>
            <p className="mt-3 text-3xl font-bold text-blue-800">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DashboardPage;
