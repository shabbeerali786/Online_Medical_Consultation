import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { API_ENDPOINTS } from '../config/api';
import AppointmentManagement from '../components/AppointmentManagement';
import MessagingPanel from '../components/MessagingPanel';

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
    id: 'patients',
    label: 'Patient Details',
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
    id: 'completed',
    label: 'Prescriptions',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    ),
  },
  {
    id: 'messages',
    label: 'Messages',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
      />
    ),
  },
  {
    id: 'profile',
    label: 'Doctor Profile',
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

const SPECIALTIES = [
  'Cardiology',
  'Dermatology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'Psychiatry',
  'General Medicine',
];

const getStatusBadgeClasses = (status) => {
  switch (status) {
    case 'scheduled':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'confirmed':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'in-progress':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'completed':
      return 'bg-slate-100 text-slate-700 border-slate-200';
    case 'rescheduled':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    case 'cancelled':
    case 'cancelled-no-show':
      return 'bg-red-50 text-red-700 border-red-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [selectedAppointmentForChat, setSelectedAppointmentForChat] = useState(null);
  const [prescriptionForm, setPrescriptionForm] = useState({
    notes: '',
    medications: '',
    followUpDate: '',
  });
  const [doctorId, setDoctorId] = useState(null);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [profileForm, setProfileForm] = useState({
    specialization: '',
    experience: 0,
    consultationFee: 0,
    bio: '',
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [prescriptionSaving, setPrescriptionSaving] = useState(false);
  const [banner, setBanner] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDoctorData = useCallback(async () => {
    try {
      setLoading(true);
      if (!user?.id) {
        setLoading(false);
        return;
      }

      const doctorResponse = await fetch(API_ENDPOINTS.DOCTOR_BY_USER(user.id));
      if (!doctorResponse.ok) {
        throw new Error('Failed to fetch doctor profile');
      }
      const doctorData = await doctorResponse.json();
      setDoctorId(doctorData._id);
      setDoctorProfile(doctorData);
      setProfileForm({
        specialization: doctorData.specialization || 'General Medicine',
        experience: doctorData.experience ?? 0,
        consultationFee: doctorData.consultationFee ?? 0,
        bio: doctorData.bio || '',
      });

      const appointmentsResponse = await fetch(API_ENDPOINTS.APPOINTMENTS_BY_DOCTOR(doctorData._id));
      if (!appointmentsResponse.ok) {
        throw new Error('Failed to fetch appointments');
      }
      const appointmentsData = await appointmentsResponse.json();
      setAppointments(appointmentsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchDoctorData();
  }, [fetchDoctorData]);

  // Refresh appointments when switching to overview, completed, patients, or messages tab
  useEffect(() => {
    if (['overview', 'patients', 'completed', 'messages'].includes(activeTab) && user?.id) {
      fetchDoctorData();
    }
  }, [activeTab, user?.id, fetchDoctorData]);

  const pendingAppointments = appointments.filter((apt) =>
    ['scheduled', 'confirmed', 'in-progress', 'rescheduled'].includes(apt.status)
  );
  const completedAppointments = appointments.filter((apt) => apt.status === 'completed');

  // Group unique patients from doctor's appointments
  const patientMap = new Map();
  appointments.forEach((apt) => {
    const pid = apt.patient?._id;
    if (!pid) return;
    if (!patientMap.has(pid)) {
      patientMap.set(pid, {
        id: pid,
        name: apt.patient?.name || 'Unknown Patient',
        email: apt.patient?.email || '',
        phone: apt.patient?.phone || '',
        totalVisits: 0,
        latestAppointment: apt,
      });
    }
    const entry = patientMap.get(pid);
    entry.totalVisits += 1;
    if (new Date(apt.dateTime) > new Date(entry.latestAppointment.dateTime)) {
      entry.latestAppointment = apt;
    }
  });
  const patientsList = Array.from(patientMap.values());

  const handlePrescriptionSubmit = async (e) => {
    e.preventDefault();
    if (!prescriptionForm.notes || !prescriptionForm.medications) {
      setBanner({ type: 'error', text: 'Please fill in both clinical notes and medications.' });
      return;
    }

    try {
      setPrescriptionSaving(true);
      const response = await fetch(API_ENDPOINTS.APPOINTMENT_BY_ID(selectedAppointment._id), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prescription: {
            notes: prescriptionForm.notes,
            medications: prescriptionForm.medications,
            followUpDate: prescriptionForm.followUpDate,
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save prescription');
      }

      const updatedAppointment = await response.json();

      setAppointments((prev) =>
        prev.map((apt) => (apt._id === updatedAppointment._id ? updatedAppointment : apt))
      );
      setSelectedAppointment(null);
      setPrescriptionForm({ notes: '', medications: '', followUpDate: '' });
      setBanner({ type: 'success', text: 'Prescription saved successfully!' });
    } catch (error) {
      console.error('Error saving prescription:', error);
      setBanner({ type: 'error', text: 'Failed to save prescription. Please try again.' });
    } finally {
      setPrescriptionSaving(false);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!doctorId) return;
    setBanner(null);
    setProfileSaving(true);

    try {
      const response = await fetch(API_ENDPOINTS.DOCTOR_BY_ID(doctorId), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          specialization: profileForm.specialization,
          experience: Number(profileForm.experience) || 0,
          consultationFee: Number(profileForm.consultationFee) || 0,
          bio: profileForm.bio,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to update doctor profile');
      }

      const updated = await response.json();
      setDoctorProfile(updated);
      setBanner({ type: 'success', text: 'Doctor profile updated successfully!' });
    } catch (error) {
      setBanner({ type: 'error', text: error.message });
    } finally {
      setProfileSaving(false);
    }
  };

  const openPrescriptionModal = (appointment) => {
    setSelectedAppointment(appointment);
    if (appointment.prescription && appointment.prescription.notes) {
      setPrescriptionForm({
        notes: appointment.prescription.notes || '',
        medications: appointment.prescription.medications || '',
        followUpDate: appointment.prescription.followUpDate || '',
      });
    } else {
      setPrescriptionForm({ notes: '', medications: '', followUpDate: '' });
    }
  };

  const getInitials = (name = '') =>
    name
      .replace(/^Dr\.\s*/i, '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase())
      .join('') || 'DR';

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setMobileSidebarOpen(false);
    setBanner(null);
  };

  const currentNav = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];
  const displaySpecialization = doctorProfile?.specialization || user?.specialization || 'Specialist';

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
          {/* Doctor Identity Card */}
          <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-600 p-4 text-white shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center font-bold text-base flex-shrink-0">
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{user?.name || 'Doctor'}</p>
                <p className="text-xs text-blue-100 truncate">{displaySpecialization}</p>
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-[11px]">
              <span className="uppercase tracking-wider font-semibold text-emerald-100">Doctor Portal</span>
              <span className="px-2 py-0.5 rounded-full bg-white/20 font-semibold capitalize">
                {doctorProfile?.verificationStatus || 'approved'}
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1" aria-label="Doctor dashboard navigation">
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
                  {item.id === 'appointments' && pendingAppointments.length > 0 && (
                    <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-blue-100 text-blue-700">
                      {pendingAppointments.length}
                    </span>
                  )}
                  {item.id === 'completed' && completedAppointments.length > 0 && (
                    <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-emerald-100 text-emerald-700">
                      {completedAppointments.length}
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
            <p className="text-xs font-semibold text-emerald-900">Patient Consultations</p>
            <p className="text-[11px] text-emerald-700 mt-0.5 mb-2.5">
              {pendingAppointments.length} pending &bull; {patientsList.length} total patients
            </p>
            <button
              type="button"
              onClick={() => handleSelectTab('messages')}
              className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
            >
              Open Patient Messages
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
                aria-label="Open doctor menu"
                className="lg:hidden p-2.5 rounded-xl bg-white border border-blue-100 text-slate-700 hover:bg-blue-50 shadow-sm"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  Doctor Dashboard &bull; {displaySpecialization}
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  {currentNav.label}
                </h1>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => handleSelectTab('appointments')}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-blue-700 bg-white border border-blue-200 hover:bg-blue-50 transition-colors"
              >
                Manage Schedule
              </button>
              <button
                type="button"
                onClick={() => handleSelectTab('completed')}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-sm shadow-blue-600/20 transition-colors"
              >
                Prescriptions
              </button>
            </div>
          </div>

          {/* Banner Notification */}
          {banner && (
            <div
              role="status"
              className={`mb-6 flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium ${
                banner.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              <span>{banner.text}</span>
              <button
                type="button"
                onClick={() => setBanner(null)}
                className="ml-4 text-xs font-bold opacity-70 hover:opacity-100"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* 1. OVERVIEW SECTION */}
          {activeTab === 'overview' && (
            <div className="space-y-6 sm:space-y-8">
              {/* Welcome Banner */}
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 via-blue-700 to-emerald-600 p-6 sm:p-8 text-white shadow-md">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                      Clinical Workspace
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold mt-1">
                      Welcome back, {user?.name || 'Doctor'}
                    </h2>
                    <p className="text-sm text-blue-100 mt-1.5 max-w-xl">
                      Review today&apos;s consultations, respond to patient messages, and issue
                      prescriptions seamlessly.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('appointments')}
                    className="self-start md:self-auto px-5 py-2.5 rounded-xl bg-white text-blue-700 font-semibold text-sm hover:bg-blue-50 shadow-sm transition-colors"
                  >
                    View Appointments
                  </button>
                </div>
              </div>

              {/* Statistics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Total Appointments
                      </p>
                      <p className="text-3xl font-bold text-slate-900 mt-1">{appointments.length}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-xs text-blue-600 font-medium mt-3">All scheduled &amp; past visits</p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Pending Appointments
                      </p>
                      <p className="text-3xl font-bold text-slate-900 mt-1">
                        {pendingAppointments.length}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-xs text-amber-700 font-medium mt-3">
                    Scheduled, confirmed &amp; active
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Completed Appointments
                      </p>
                      <p className="text-3xl font-bold text-slate-900 mt-1">
                        {completedAppointments.length}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-xs text-emerald-700 font-medium mt-3">
                    Ready for prescription review
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Total Patients
                      </p>
                      <p className="text-3xl font-bold text-slate-900 mt-1">{patientsList.length}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 font-medium mt-3">Unique patients consulted</p>
                </div>
              </div>

              {/* Recent Appointments Table */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Recent Patient Appointments</h3>
                    <p className="text-xs text-slate-500">
                      Quick overview of patient details, reasons, and consultation status
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('appointments')}
                    className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Open full manager →
                  </button>
                </div>

                {loading ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    Loading appointments...
                  </div>
                ) : appointments.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="text-sm font-semibold text-slate-800">No appointments scheduled yet</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Patient bookings will appear here automatically.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            Patient
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            Date &amp; Time
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            Reason
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-slate-100">
                        {appointments.slice(0, 6).map((apt) => {
                          const d = new Date(apt.dateTime);
                          return (
                            <tr key={apt._id} className="hover:bg-blue-50/30 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center space-x-3">
                                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center">
                                    {getInitials(apt.patient?.name)}
                                  </div>
                                  <div>
                                    <p className="text-sm font-semibold text-slate-900">
                                      {apt.patient?.name || 'Unknown Patient'}
                                    </p>
                                    <p className="text-xs text-slate-500">{apt.patient?.email}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                <p>{d.toLocaleDateString()}</p>
                                <p className="text-xs text-slate-500">
                                  {d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </td>
                              <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate">
                                {apt.reason || 'Consultation'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span
                                  className={`px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${getStatusBadgeClasses(
                                    apt.status
                                  )}`}
                                >
                                  {apt.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-semibold space-x-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedAppointmentForChat(apt);
                                    setActiveTab('messages');
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                                >
                                  Message
                                </button>
                                {apt.status === 'completed' && (
                                  <button
                                    type="button"
                                    onClick={() => openPrescriptionModal(apt)}
                                    className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                                  >
                                    {apt.prescription?.notes ? 'Edit Rx' : 'Add Rx'}
                                  </button>
                                )}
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

          {/* 2. APPOINTMENT MANAGEMENT SECTION */}
          {activeTab === 'appointments' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-blue-100 p-4 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase">Total</p>
                    <p className="text-2xl font-bold text-slate-900">{appointments.length}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                    All
                  </span>
                </div>
                <div className="bg-white rounded-2xl border border-amber-100 p-4 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase">Pending / Active</p>
                    <p className="text-2xl font-bold text-slate-900">{pendingAppointments.length}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
                    Actionable
                  </span>
                </div>
                <div className="bg-white rounded-2xl border border-emerald-100 p-4 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase">Completed</p>
                    <p className="text-2xl font-bold text-slate-900">{completedAppointments.length}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                    Done
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
                <AppointmentManagement />
              </div>
            </div>
          )}

          {/* 3. PATIENT DETAILS SECTION */}
          {activeTab === 'patients' && (
            <div className="space-y-6">
              {loading ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                  Loading patient records...
                </div>
              ) : patientsList.length === 0 ? (
                <div className="bg-white rounded-2xl border border-blue-100 p-10 text-center shadow-sm">
                  <p className="text-base font-semibold text-slate-800">No patients yet</p>
                  <p className="text-sm text-slate-500 mt-1">
                    Patients who book appointments with you will appear here with their visit history.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {patientsList.map((patient) => {
                    const latest = patient.latestAppointment;
                    const latestDate = new Date(latest.dateTime);
                    return (
                      <div
                        key={patient.id}
                        className="bg-white rounded-2xl border border-slate-200/90 hover:border-blue-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3 mb-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 text-white font-bold text-base flex items-center justify-center flex-shrink-0">
                                {getInitials(patient.name)}
                              </div>
                              <div>
                                <h3 className="text-base font-bold text-slate-900">{patient.name}</h3>
                                <p className="text-xs text-slate-500 break-all">{patient.email}</p>
                              </div>
                            </div>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                              {patient.totalVisits} visit{patient.totalVisits > 1 ? 's' : ''}
                            </span>
                          </div>

                          <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                            {patient.phone && (
                              <p>
                                <span className="font-semibold text-slate-800">Phone:</span> {patient.phone}
                              </p>
                            )}
                            <p>
                              <span className="font-semibold text-slate-800">Latest Visit:</span>{' '}
                              {latestDate.toLocaleDateString()} at{' '}
                              {latestDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                            <p>
                              <span className="font-semibold text-slate-800">Reason:</span>{' '}
                              {latest.reason || 'General Consultation'}
                            </p>
                            <div className="pt-1 flex items-center justify-between">
                              <span className="font-semibold text-slate-800">Status:</span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border capitalize ${getStatusBadgeClasses(
                                  latest.status
                                )}`}
                              >
                                {latest.status}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedAppointmentForChat(latest);
                              setActiveTab('messages');
                            }}
                            className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                          >
                            Message Patient
                          </button>
                          {latest.status === 'completed' && (
                            <button
                              type="button"
                              onClick={() => openPrescriptionModal(latest)}
                              className="py-2 px-3 rounded-xl text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                            >
                              {latest.prescription?.notes ? 'Edit Rx' : 'Add Rx'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 4. PRESCRIPTION MANAGEMENT SECTION */}
          {activeTab === 'completed' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">Completed Appointments &amp; Prescriptions</h2>
                    <p className="text-sm text-slate-500">
                      Add or update clinical notes, prescribed medications, and follow-up dates.
                    </p>
                  </div>
                  <span className="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {completedAppointments.length} Completed
                  </span>
                </div>

                {completedAppointments.length === 0 ? (
                  <div className="rounded-2xl bg-blue-50/50 border border-blue-100 p-10 text-center">
                    <p className="text-base font-semibold text-slate-800">No completed appointments yet</p>
                    <p className="text-sm text-slate-500 mt-1">
                      Mark an appointment as completed in Appointment Management to issue a prescription.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {completedAppointments.map((appointment) => {
                      const appointmentDate = new Date(appointment.dateTime);
                      return (
                        <div
                          key={appointment._id}
                          className="rounded-2xl border border-slate-200 hover:border-blue-200 p-5 sm:p-6 bg-white shadow-sm transition-all"
                        >
                          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                            <div className="flex-1 space-y-2">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <h3 className="text-lg font-bold text-slate-900">
                                  {appointment.patient?.name || 'Unknown Patient'}
                                </h3>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${getStatusBadgeClasses(
                                    appointment.status
                                  )}`}
                                >
                                  {appointment.status}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500">{appointment.patient?.email}</p>
                              <p className="text-sm text-slate-600">
                                <span className="font-medium text-slate-800">Date:</span>{' '}
                                {appointmentDate.toLocaleDateString()} at{' '}
                                {appointmentDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                              <p className="text-sm text-slate-600">
                                <span className="font-medium text-slate-800">Reason:</span>{' '}
                                {appointment.reason || 'N/A'}
                              </p>

                              {appointment.prescription && appointment.prescription.notes && (
                                <div className="mt-4 p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2">
                                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                                    Issued Prescription
                                  </h4>
                                  <p className="text-sm text-slate-700">
                                    <strong>Clinical Notes:</strong> {appointment.prescription.notes}
                                  </p>
                                  <p className="text-sm text-slate-700">
                                    <strong>Medications:</strong> {appointment.prescription.medications}
                                  </p>
                                  {appointment.prescription.followUpDate && (
                                    <p className="text-sm text-slate-700">
                                      <strong>Follow-up Date:</strong> {appointment.prescription.followUpDate}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center space-x-2.5 self-start">
                              <button
                                type="button"
                                onClick={() => openPrescriptionModal(appointment)}
                                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-colors"
                              >
                                {appointment.prescription?.notes ? 'Edit Prescription' : 'Add Prescription'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 5. DOCTOR-PATIENT MESSAGES SECTION */}
          {activeTab === 'messages' && (
            <div>
              {appointments.length === 0 ? (
                <div className="bg-white rounded-2xl border border-blue-100 p-10 text-center shadow-sm">
                  <p className="text-base font-semibold text-slate-800">No messages yet</p>
                  <p className="text-sm text-slate-500 mt-1">
                    Once patients book appointments with you, you can select an appointment and message them here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Appointment Selector */}
                  <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 h-fit">
                    <h2 className="text-base font-bold text-slate-900 mb-1">Patient Conversations</h2>
                    <p className="text-xs text-slate-500 mb-4">
                      Select an appointment to view and reply to the patient
                    </p>
                    <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                      {appointments.map((apt) => {
                        const appointmentDate = new Date(apt.dateTime);
                        const isSelected = selectedAppointmentForChat?._id === apt._id;
                        return (
                          <button
                            key={apt._id}
                            type="button"
                            onClick={() => setSelectedAppointmentForChat(apt)}
                            className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                              isSelected
                                ? 'border-blue-500 bg-blue-50/70 shadow-sm'
                                : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-semibold text-sm text-slate-900">
                                {apt.patient?.name || 'Unknown Patient'}
                              </p>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border capitalize ${getStatusBadgeClasses(
                                  apt.status
                                )}`}
                              >
                                {apt.status}
                              </span>
                            </div>
                            {apt.patient?.email && (
                              <p className="text-xs text-slate-500 mt-0.5">{apt.patient.email}</p>
                            )}
                            <p className="text-xs text-slate-600 mt-1">
                              {appointmentDate.toLocaleDateString()} at{' '}
                              {appointmentDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                            {apt.reason && (
                              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{apt.reason}</p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Messaging Panel */}
                  <div className="lg:col-span-7">
                    {selectedAppointmentForChat ? (
                      <MessagingPanel
                        appointmentId={selectedAppointmentForChat._id}
                        otherUserId={selectedAppointmentForChat.patient?._id}
                        otherUserName={selectedAppointmentForChat.patient?.name || 'Patient'}
                      />
                    ) : (
                      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm h-[400px] lg:h-[600px] flex flex-col items-center justify-center p-8 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                          </svg>
                        </div>
                        <p className="text-base font-bold text-slate-900">Select a Patient Thread</p>
                        <p className="text-sm text-slate-500 mt-1 max-w-xs">
                          Choose an appointment on the left to start chatting with your patient.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 6. DOCTOR PROFILE SECTION */}
          {activeTab === 'profile' && (
            <div className="max-w-3xl space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-100">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 text-white flex items-center justify-center font-bold text-xl shadow-sm">
                      {getInitials(user?.name)}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        {doctorProfile?.user?.name || user?.name}
                      </h2>
                      <p className="text-sm text-slate-500">
                        {doctorProfile?.user?.email || user?.email}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold border capitalize ${
                      doctorProfile?.verificationStatus === 'approved'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    Verification: {doctorProfile?.verificationStatus || 'pending'}
                  </span>
                </div>

                {/* Read-Only Credential Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 p-4 rounded-2xl bg-blue-50/50 border border-blue-100 text-sm">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Medical License Number
                    </p>
                    <p className="font-bold text-slate-900 mt-0.5">
                      {doctorProfile?.licenseNumber || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Qualification
                    </p>
                    <p className="font-bold text-slate-900 mt-0.5">
                      {doctorProfile?.qualification || 'N/A'}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleProfileSave} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="doc-spec" className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Specialization
                      </label>
                      <select
                        id="doc-spec"
                        value={profileForm.specialization}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, specialization: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {SPECIALTIES.map((spec) => (
                          <option key={spec} value={spec}>
                            {spec}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="doc-exp" className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Experience (Years)
                      </label>
                      <input
                        id="doc-exp"
                        type="number"
                        min="0"
                        value={profileForm.experience}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, experience: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="doc-fee" className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Consultation Fee ($)
                      </label>
                      <input
                        id="doc-fee"
                        type="number"
                        min="0"
                        value={profileForm.consultationFee}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, consultationFee: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="doc-bio" className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Professional Bio
                    </label>
                    <textarea
                      id="doc-bio"
                      rows="4"
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                      placeholder="Share your clinical background and areas of focus..."
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={profileSaving || !doctorId}
                      className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 shadow-sm transition-colors"
                    >
                      {profileSaving ? 'Saving...' : 'Save Doctor Profile'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Prescription Modal */}
          {selectedAppointment && (
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-2xl shadow-xl border border-blue-100 w-full max-w-lg p-6 sm:p-7">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      {selectedAppointment.prescription?.notes ? 'Edit Prescription' : 'Add Prescription'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Patient: <strong className="text-slate-700">{selectedAppointment.patient?.name}</strong> &bull;{' '}
                      {new Date(selectedAppointment.dateTime).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAppointment(null);
                      setPrescriptionForm({ notes: '', medications: '', followUpDate: '' });
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                    aria-label="Close modal"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handlePrescriptionSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="notes" className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Clinical Notes
                    </label>
                    <textarea
                      id="notes"
                      value={prescriptionForm.notes}
                      onChange={(e) => setPrescriptionForm({ ...prescriptionForm, notes: e.target.value })}
                      rows="3"
                      className="block w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter clinical notes and diagnosis"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="medications" className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Medications &amp; Dosage
                    </label>
                    <textarea
                      id="medications"
                      value={prescriptionForm.medications}
                      onChange={(e) =>
                        setPrescriptionForm({ ...prescriptionForm, medications: e.target.value })
                      }
                      rows="3"
                      className="block w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter prescribed medications and dosages"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="followUpDate" className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Follow-up Date (Optional)
                    </label>
                    <input
                      type="date"
                      id="followUpDate"
                      value={prescriptionForm.followUpDate}
                      onChange={(e) =>
                        setPrescriptionForm({ ...prescriptionForm, followUpDate: e.target.value })
                      }
                      className="block w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={prescriptionSaving}
                      className="flex-1 bg-blue-600 text-white py-2.5 px-4 rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors"
                    >
                      {prescriptionSaving
                        ? 'Saving...'
                        : selectedAppointment.prescription?.notes
                        ? 'Update Prescription'
                        : 'Save Prescription'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAppointment(null);
                        setPrescriptionForm({ notes: '', medications: '', followUpDate: '' });
                      }}
                      className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DoctorDashboard;
