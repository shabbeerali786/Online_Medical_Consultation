import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { API_ENDPOINTS } from '../config/api';
import UserManagement from '../components/UserManagement';
import DoctorVerification from '../components/DoctorVerification';
import AppointmentManagement from '../components/AppointmentManagement';

const NAV_ITEMS = [
  {
    id: 'overview',
    label: 'Overview',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
      />
    ),
  },
  {
    id: 'patients',
    label: 'Patient Management',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
      />
    ),
  },
  {
    id: 'verification',
    label: 'Doctor Management',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
      />
    ),
  },
  {
    id: 'users',
    label: 'All Users',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
      />
    ),
  },
  {
    id: 'appointments',
    label: 'Appointments',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    ),
  },
  {
    id: 'profile',
    label: 'Admin Profile',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
      />
    ),
  },
];

const getStatusBadgeClasses = (status) => {
  switch (status) {
    case 'scheduled':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'confirmed':
    case 'approved':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'in-progress':
    case 'pending':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'completed':
      return 'bg-slate-100 text-slate-700 border-slate-200';
    case 'rescheduled':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    case 'cancelled':
    case 'cancelled-no-show':
    case 'rejected':
      return 'bg-red-50 text-red-700 border-red-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Patient Management view filters & modal
  const [patientSearch, setPatientSearch] = useState('');
  const [patientStatusFilter, setPatientStatusFilter] = useState('all');
  const [selectedPatient, setSelectedPatient] = useState(null);

  // Overview appointment quick filter
  const [overviewStatusFilter, setOverviewStatusFilter] = useState('all');

  // Admin Profile state
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileStatus, setProfileStatus] = useState(null);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
  });

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDoctors: 0,
    totalPatients: 0,
    totalAppointments: 0,
    pendingVerifications: 0,
    completedAppointments: 0,
  });

  const loadData = useCallback(async () => {
    try {
      const [usersResponse, doctorsResponse, pendingResponse, appointmentsResponse] =
        await Promise.all([
          fetch(API_ENDPOINTS.USERS),
          fetch(API_ENDPOINTS.DOCTORS),
          fetch(`${API_ENDPOINTS.DOCTORS}?status=pending`),
          fetch(API_ENDPOINTS.APPOINTMENTS),
        ]);

      let nextUsers = [];
      let nextDoctors = [];
      let nextPending = [];
      let nextAppointments = [];

      if (usersResponse.ok) {
        nextUsers = await usersResponse.json();
        setUsers(nextUsers);
      }

      if (doctorsResponse.ok) {
        nextDoctors = await doctorsResponse.json();
        setDoctors(nextDoctors);
      }

      if (pendingResponse.ok) {
        nextPending = await pendingResponse.json();
        setPendingDoctors(nextPending);
      }

      if (appointmentsResponse.ok) {
        nextAppointments = await appointmentsResponse.json();
        setAppointments(nextAppointments);
      }

      setStats({
        totalUsers: nextUsers.length,
        totalDoctors: nextUsers.filter((u) => u.role === 'doctor').length,
        totalPatients: nextUsers.filter((u) => u.role === 'patient').length,
        totalAppointments: nextAppointments.length,
        pendingVerifications: nextPending.length,
        completedAppointments: nextAppointments.filter((a) => a.status === 'completed').length,
      });
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAdminProfile = useCallback(async () => {
    if (!user?.id) return;
    try {
      setProfileLoading(true);
      const response = await fetch(API_ENDPOINTS.USER_BY_ID(user.id));
      if (response.ok) {
        const data = await response.json();
        setProfileData({
          name: data.name || user?.name || '',
          email: data.email || user?.email || '',
          phone: data.phone || '',
          address: data.address || '',
        });
      }
    } catch (error) {
      console.error('Error loading admin profile:', error);
    } finally {
      setProfileLoading(false);
    }
  }, [user?.id, user?.name, user?.email]);

  useEffect(() => {
    loadData();
    loadAdminProfile();
  }, [loadData, loadAdminProfile]);

  // Refresh data periodically every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      loadData();
    }, 30000);

    return () => clearInterval(interval);
  }, [loadData]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!user?.id) return;
    setProfileStatus(null);
    setProfileSaving(true);

    try {
      const response = await fetch(API_ENDPOINTS.USER_BY_ID(user.id), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: profileData.name,
          email: profileData.email,
          phone: profileData.phone,
          address: profileData.address,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to update profile');
      }

      const updated = await response.json();
      setProfileData({
        name: updated.name || profileData.name,
        email: updated.email || profileData.email,
        phone: updated.phone || '',
        address: updated.address || '',
      });
      setProfileStatus({ type: 'success', text: 'Admin profile updated successfully.' });
    } catch (error) {
      setProfileStatus({ type: 'error', text: error.message });
    } finally {
      setProfileSaving(false);
    }
  };

  const patients = users.filter((u) => u.role === 'patient');
  const filteredPatients = patients.filter((p) => {
    const q = patientSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (p.name || '').toLowerCase().includes(q) ||
      (p.email || '').toLowerCase().includes(q) ||
      (p.phone || '').toLowerCase().includes(q);
    const matchesStatus =
      patientStatusFilter === 'all' ||
      (patientStatusFilter === 'active' && p.isActive !== false) ||
      (patientStatusFilter === 'inactive' && p.isActive === false) ||
      (patientStatusFilter === 'verified' && p.isVerified) ||
      (patientStatusFilter === 'unverified' && !p.isVerified);
    return matchesSearch && matchesStatus;
  });

  const filteredOverviewAppointments = appointments.filter(
    (apt) => overviewStatusFilter === 'all' || apt.status === overviewStatusFilter
  );

  const getInitials = (name = '') =>
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase())
      .join('') || 'AD';

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setMobileSidebarOpen(false);
    if (tabId === 'overview' || tabId === 'patients') {
      loadData();
    }
  };

  const currentNav = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];

  const getPatientAppointments = (patientId) =>
    appointments.filter((apt) => apt.patient?._id === patientId || apt.patient === patientId);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed lg:sticky top-16 left-0 z-40 h-[calc(100vh-4rem)] w-64 bg-white border-r border-blue-100 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 space-y-6 overflow-y-auto">
          {/* Admin Identity Card */}
          <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-600 p-4 text-white shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center font-bold text-base flex-shrink-0">
                {getInitials(profileData.name || user?.name)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{profileData.name || user?.name || 'Admin'}</p>
                <p className="text-xs text-blue-100 truncate">{profileData.email || user?.email}</p>
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-[11px]">
              <span className="uppercase tracking-wider font-semibold text-emerald-100">Admin Portal</span>
              <span className="px-2 py-0.5 rounded-full bg-white/20 font-semibold">System</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1" aria-label="Admin dashboard navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm border border-blue-100'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center space-x-3">
                    <svg
                      className={`w-5 h-5 ${isActive ? 'text-blue-600' : 'text-slate-400'}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      {item.icon}
                    </svg>
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'verification' && stats.pendingVerifications > 0 && (
                    <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-amber-100 text-amber-800">
                      {stats.pendingVerifications}
                    </span>
                  )}
                  {item.id === 'patients' && stats.totalPatients > 0 && (
                    <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-blue-100 text-blue-700">
                      {stats.totalPatients}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Bottom Card */}
        <div className="p-4 border-t border-slate-100">
          <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3.5">
            <p className="text-xs font-semibold text-emerald-900">Doctor Verification Queue</p>
            <p className="text-[11px] text-emerald-700 mt-0.5 mb-2.5">
              {stats.pendingVerifications} pending application(s)
            </p>
            <button
              type="button"
              onClick={() => handleSelectTab('verification')}
              className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
            >
              Review Doctors
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open admin menu"
                className="lg:hidden p-2.5 rounded-xl bg-white border border-blue-100 text-slate-700 hover:bg-blue-50 shadow-sm"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  Admin Control Center
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  {currentNav.label}
                </h1>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => handleSelectTab('verification')}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-blue-700 bg-white border border-blue-200 hover:bg-blue-50 transition-colors"
              >
                Verify Doctors
              </button>
              <button
                type="button"
                onClick={() => handleSelectTab('appointments')}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-sm shadow-blue-600/20 transition-colors"
              >
                All Appointments
              </button>
            </div>
          </div>

          {/* 1. OVERVIEW SECTION */}
          {activeTab === 'overview' && (
            <div className="space-y-6 sm:space-y-8">
              {/* Welcome Banner */}
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 via-blue-700 to-emerald-600 p-6 sm:p-8 text-white shadow-md">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                      Platform Administration
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold mt-1">
                      Welcome back, {profileData.name || user?.name || 'Admin'}
                    </h2>
                    <p className="text-sm text-blue-100 mt-1.5 max-w-xl">
                      Monitor patient registrations, verify medical licenses, and oversee all
                      platform consultations in real time.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('verification')}
                    className="self-start md:self-auto px-5 py-2.5 rounded-xl bg-white text-blue-700 font-semibold text-sm hover:bg-blue-50 shadow-sm transition-colors"
                  >
                    Pending Verifications ({stats.pendingVerifications})
                  </button>
                </div>
              </div>

              {/* 4 Required Statistics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Total Patients
                      </p>
                      <p className="text-3xl font-bold text-slate-900 mt-1">{stats.totalPatients}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-xs text-blue-600 font-medium mt-3">Registered patient accounts</p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Total Doctors
                      </p>
                      <p className="text-3xl font-bold text-slate-900 mt-1">{stats.totalDoctors}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-xs text-emerald-700 font-medium mt-3">
                    {doctors.length} approved specialist(s)
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Total Appointments
                      </p>
                      <p className="text-3xl font-bold text-slate-900 mt-1">
                        {stats.totalAppointments}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 font-medium mt-3">
                    {stats.completedAppointments} completed consultations
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Pending Doctor Verifications
                      </p>
                      <p className="text-3xl font-bold text-slate-900 mt-1">
                        {stats.pendingVerifications}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-xs text-amber-700 font-medium mt-3">Awaiting admin review</p>
                </div>
              </div>

              {/* Overview Tables Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Recent Appointments Table */}
                <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                  <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Platform Appointments</h3>
                      <p className="text-xs text-slate-500">Filter recent consultations by status</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <select
                        value={overviewStatusFilter}
                        onChange={(e) => setOverviewStatusFilter(e.target.value)}
                        aria-label="Filter overview appointments by status"
                        className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="all">All Statuses</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="rescheduled">Rescheduled</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleSelectTab('appointments')}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
                      >
                        Manage all →
                      </button>
                    </div>
                  </div>

                  {loading ? (
                    <div className="p-8 text-center text-sm text-slate-500">Loading appointments...</div>
                  ) : filteredOverviewAppointments.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                      No appointments match the selected status.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                          <tr>
                            <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                              Patient
                            </th>
                            <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                              Doctor
                            </th>
                            <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                              Date
                            </th>
                            <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                              Status
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {filteredOverviewAppointments.slice(0, 6).map((apt) => (
                            <tr key={apt._id} className="hover:bg-blue-50/30 transition-colors">
                              <td className="px-5 py-3.5 whitespace-nowrap text-sm font-medium text-slate-900">
                                {apt.patient?.name || 'Unknown'}
                              </td>
                              <td className="px-5 py-3.5 whitespace-nowrap text-sm text-slate-600">
                                {apt.doctor?.user?.name || 'Unknown'}
                              </td>
                              <td className="px-5 py-3.5 whitespace-nowrap text-xs text-slate-500">
                                {new Date(apt.dateTime).toLocaleDateString()}
                              </td>
                              <td className="px-5 py-3.5 whitespace-nowrap">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${getStatusBadgeClasses(
                                    apt.status
                                  )}`}
                                >
                                  {apt.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Pending Verifications Card */}
                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-slate-900">Pending Doctors</h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                        {pendingDoctors.length}
                      </span>
                    </div>

                    {pendingDoctors.length === 0 ? (
                      <div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-5 text-center">
                        <p className="text-sm font-semibold text-emerald-900">All caught up!</p>
                        <p className="text-xs text-emerald-700 mt-1">
                          No pending doctor verification requests right now.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {pendingDoctors.slice(0, 4).map((doc) => (
                          <div
                            key={doc._id}
                            className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60"
                          >
                            <p className="text-sm font-bold text-slate-900">
                              {doc.user?.name || 'Applicant'}
                            </p>
                            <p className="text-xs text-blue-700 font-medium">{doc.specialization}</p>
                            <p className="text-[11px] text-slate-500 mt-1">
                              License: {doc.licenseNumber}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectTab('verification')}
                    className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                  >
                    Open Doctor Verification
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. PATIENT MANAGEMENT SECTION */}
          {activeTab === 'patients' && (
            <div className="space-y-6">
              {/* Filter Bar */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-8">
                    <label htmlFor="patientSearch" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      Search Patients
                    </label>
                    <input
                      id="patientSearch"
                      type="text"
                      value={patientSearch}
                      onChange={(e) => setPatientSearch(e.target.value)}
                      placeholder="Search by patient name, email, or phone..."
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label htmlFor="patientStatus" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      Account Status
                    </label>
                    <select
                      id="patientStatus"
                      value={patientStatusFilter}
                      onChange={(e) => setPatientStatusFilter(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">All Patients</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="verified">Verified</option>
                      <option value="unverified">Unverified</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Patients Table */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900">
                    Registered Patients ({filteredPatients.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('users')}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Edit / Deactivate in All Users →
                  </button>
                </div>

                {loading ? (
                  <div className="p-10 text-center text-sm text-slate-500">Loading patients...</div>
                ) : filteredPatients.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-500">
                    No patients match your search criteria.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                            Patient
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                            Phone
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                            Appointments
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                            Status
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase">
                            Details
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {filteredPatients.map((patient) => {
                          const count = getPatientAppointments(patient._id).length;
                          return (
                            <tr key={patient._id} className="hover:bg-blue-50/30 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center space-x-3">
                                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center">
                                    {getInitials(patient.name)}
                                  </div>
                                  <div>
                                    <p className="text-sm font-semibold text-slate-900">{patient.name}</p>
                                    <p className="text-xs text-slate-500">{patient.email}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                {patient.phone || 'N/A'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 font-medium">
                                {count}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                                      patient.isVerified
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        : 'bg-amber-50 text-amber-700 border-amber-200'
                                    }`}
                                  >
                                    {patient.isVerified ? 'Verified' : 'Unverified'}
                                  </span>
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                                      patient.isActive !== false
                                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                                        : 'bg-red-50 text-red-700 border-red-200'
                                    }`}
                                  >
                                    {patient.isActive !== false ? 'Active' : 'Inactive'}
                                  </span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right">
                                <button
                                  type="button"
                                  onClick={() => setSelectedPatient(patient)}
                                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors"
                                >
                                  View Details
                                </button>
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
          )}

          {/* 3. DOCTOR MANAGEMENT / VERIFICATION SECTION */}
          {activeTab === 'verification' && (
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
              <DoctorVerification />
            </div>
          )}

          {/* 4. ALL USERS MANAGEMENT SECTION */}
          {activeTab === 'users' && (
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
              <UserManagement />
            </div>
          )}

          {/* 5. APPOINTMENT MANAGEMENT SECTION */}
          {activeTab === 'appointments' && (
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
              <AppointmentManagement />
            </div>
          )}

          {/* 6. ADMIN PROFILE SECTION */}
          {activeTab === 'profile' && (
            <div className="max-w-3xl space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-100">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 text-white flex items-center justify-center font-bold text-xl shadow-sm">
                      {getInitials(profileData.name || user?.name)}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        {profileData.name || user?.name}
                      </h2>
                      <p className="text-sm text-slate-500">{profileData.email || user?.email}</p>
                    </div>
                  </div>
                  <span className="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Administrator
                  </span>
                </div>

                {profileStatus && (
                  <div
                    role="status"
                    className={`mb-5 px-4 py-3 rounded-xl border text-sm font-medium ${
                      profileStatus.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-red-50 border-red-200 text-red-700'
                    }`}
                  >
                    {profileStatus.text}
                  </div>
                )}

                {profileLoading ? (
                  <p className="text-sm text-slate-500 py-6">Loading profile...</p>
                ) : (
                  <form onSubmit={handleProfileSave} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="admin-name" className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Full Name
                        </label>
                        <input
                          id="admin-name"
                          type="text"
                          required
                          value={profileData.name}
                          onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="admin-email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Email Address
                        </label>
                        <input
                          id="admin-email"
                          type="email"
                          required
                          value={profileData.email}
                          onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="admin-phone" className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Phone Number
                      </label>
                      <input
                        id="admin-phone"
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        placeholder="+1 555 000 0000"
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-address" className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Office / Contact Address
                      </label>
                      <textarea
                        id="admin-address"
                        rows="3"
                        value={profileData.address}
                        onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                        placeholder="Enter contact address"
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="submit"
                        disabled={profileSaving}
                        className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 shadow-sm transition-colors"
                      >
                        {profileSaving ? 'Saving...' : 'Save Admin Profile'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* Patient Details Modal */}
          {selectedPatient && (
            <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-2xl shadow-xl border border-blue-100 w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
                <div className="flex items-start justify-between pb-4 mb-4 border-b border-slate-100">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 text-white font-bold flex items-center justify-center">
                      {getInitials(selectedPatient.name)}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{selectedPatient.name}</h3>
                      <p className="text-xs text-slate-500">{selectedPatient.email}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedPatient(null)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                    aria-label="Close patient details"
                  >
                    ✕
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm mb-5">
                  <div className="p-3 rounded-xl bg-slate-50">
                    <p className="text-xs text-slate-500">Phone</p>
                    <p className="font-semibold text-slate-900">{selectedPatient.phone || 'N/A'}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <p className="text-xs text-slate-500">Gender</p>
                    <p className="font-semibold text-slate-900 capitalize">
                      {selectedPatient.gender || 'N/A'}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <p className="text-xs text-slate-500">Date of Birth</p>
                    <p className="font-semibold text-slate-900">
                      {selectedPatient.dateOfBirth
                        ? new Date(selectedPatient.dateOfBirth).toLocaleDateString()
                        : 'N/A'}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <p className="text-xs text-slate-500">Total Appointments</p>
                    <p className="font-semibold text-slate-900">
                      {getPatientAppointments(selectedPatient._id).length}
                    </p>
                  </div>
                  <div className="col-span-2 p-3 rounded-xl bg-slate-50">
                    <p className="text-xs text-slate-500">Address</p>
                    <p className="font-semibold text-slate-900">{selectedPatient.address || 'N/A'}</p>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPatient(null);
                      handleSelectTab('users');
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors"
                  >
                    Manage User Account
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPatient(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
