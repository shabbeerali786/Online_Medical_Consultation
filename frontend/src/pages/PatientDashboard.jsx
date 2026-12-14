import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { API_ENDPOINTS } from '../config/api';
import AppointmentManagement from '../components/AppointmentManagement';
import DocumentUpload from '../components/DocumentUpload';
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
    id: 'doctors',
    label: 'Find Doctors',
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
    id: 'book',
    label: 'Book Appointment',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
      />
    ),
  },
  {
    id: 'appointments',
    label: 'My Appointments',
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
    id: 'prescriptions',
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
    id: 'documents',
    label: 'Medical Documents',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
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
    label: 'Patient Profile',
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

const PatientDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [doctorSearch, setDoctorSearch] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [banner, setBanner] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    doctorId: '',
    date: '',
    time: '',
    reason: '',
  });
  const [selectedAppointmentForChat, setSelectedAppointmentForChat] = useState(null);

  // Patient Profile state
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileStatus, setProfileStatus] = useState(null);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    dateOfBirth: '',
    gender: '',
    isVerified: false,
  });

  const loadDashboardData = useCallback(async () => {
    try {
      setLoadingData(true);
      // Load doctors from backend
      const doctorsResponse = await fetch(API_ENDPOINTS.DOCTORS);
      if (doctorsResponse.ok) {
        const backendDoctors = await doctorsResponse.json();
        const transformedDoctors = backendDoctors.map((doctor) => ({
          id: doctor._id,
          userId: doctor.user?._id || '',
          name: doctor.user?.name || 'Unknown Doctor',
          specialization: doctor.specialization || 'General Medicine',
          qualification: doctor.qualification || '',
          experience: `${doctor.experience || 0} years`,
          consultationFee: doctor.consultationFee || 0,
          rating: 4.8,
          bio: doctor.bio || 'Dedicated to attentive online medical care.',
        }));
        setDoctors(transformedDoctors);
      } else {
        console.error('Failed to load doctors from backend');
        setDoctors([]);
      }

      // Load appointments from backend for logged-in patient
      if (user?.id) {
        const appointmentsResponse = await fetch(`${API_ENDPOINTS.APPOINTMENTS}?patientId=${user.id}`);
        if (appointmentsResponse.ok) {
          const backendAppointments = await appointmentsResponse.json();
          const transformedAppointments = backendAppointments.map((apt) => ({
            id: apt._id,
            patientName: apt.patient?.name || user?.name || 'Patient',
            doctorId: apt.doctor?._id || '',
            doctorUserId: apt.doctor?.user?._id || '',
            doctorName: apt.doctor?.user?.name || 'Unknown Doctor',
            specialization: apt.doctor?.specialization || 'Specialist',
            dateTime: apt.dateTime,
            date: new Date(apt.dateTime).toISOString().split('T')[0],
            time: new Date(apt.dateTime).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            }),
            status: apt.status,
            reason: apt.reason,
            notes: apt.notes || '',
            prescription: apt.prescription || null,
          }));
          setAppointments(transformedAppointments);
        } else {
          console.error('Failed to load appointments from backend');
          setAppointments([]);
        }
      } else {
        setAppointments([]);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setDoctors([]);
      setAppointments([]);
    } finally {
      setLoadingData(false);
    }
  }, [user?.id, user?.name]);

  const loadPatientProfile = useCallback(async () => {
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
          dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth).toISOString().split('T')[0] : '',
          gender: data.gender || '',
          isVerified: Boolean(data.isVerified),
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setProfileLoading(false);
    }
  }, [user?.id, user?.name, user?.email]);

  useEffect(() => {
    loadDashboardData();
    loadPatientProfile();
  }, [loadDashboardData, loadPatientProfile]);

  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSpecialty =
      !selectedSpecialization || doctor.specialization === selectedSpecialization;
    const query = doctorSearch.trim().toLowerCase();
    const matchesSearch =
      !query ||
      doctor.name.toLowerCase().includes(query) ||
      doctor.specialization.toLowerCase().includes(query);
    return matchesSpecialty && matchesSearch;
  });

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBanner(null);

    if (!bookingForm.doctorId || !bookingForm.date || !bookingForm.time || !bookingForm.reason) {
      setBanner({ type: 'error', text: 'Please fill in all appointment fields.' });
      return;
    }

    const selectedDoctor = doctors.find((d) => d.id === bookingForm.doctorId);
    if (!selectedDoctor) {
      setBanner({ type: 'error', text: 'Please select a valid doctor.' });
      return;
    }

    try {
      setBookingLoading(true);
      // Convert time format from "10:00 AM" to "10:00"
      const timeOnly = bookingForm.time.replace(/\s*(AM|PM)/i, '');
      const isPM = bookingForm.time.toUpperCase().includes('PM');
      let [hours, minutes] = timeOnly.split(':');
      hours = parseInt(hours, 10);

      if (isPM && hours !== 12) {
        hours += 12;
      } else if (!isPM && hours === 12) {
        hours = 0;
      }

      const appointmentData = {
        patient: user?.id,
        doctor: selectedDoctor.id,
        dateTime: new Date(`${bookingForm.date}T${hours.toString().padStart(2, '0')}:${minutes}:00`).toISOString(),
        reason: bookingForm.reason,
      };

      const response = await fetch(API_ENDPOINTS.APPOINTMENTS, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(appointmentData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to book appointment');
      }

      const newAppointment = await response.json();

      setAppointments((prev) => [
        ...prev,
        {
          id: newAppointment._id,
          patientName: user?.name || 'Patient',
          doctorId: newAppointment.doctor?._id || selectedDoctor.id,
          doctorUserId: newAppointment.doctor?.user?._id || selectedDoctor.userId,
          doctorName: newAppointment.doctor?.user?.name || selectedDoctor.name,
          specialization: newAppointment.doctor?.specialization || selectedDoctor.specialization,
          dateTime: newAppointment.dateTime || appointmentData.dateTime,
          date: bookingForm.date,
          time: bookingForm.time,
          status: newAppointment.status || 'scheduled',
          reason: bookingForm.reason,
          notes: newAppointment.notes || '',
          prescription: newAppointment.prescription || null,
        },
      ]);

      setBookingForm({ doctorId: '', date: '', time: '', reason: '' });
      setBanner({ type: 'success', text: 'Appointment booked successfully!' });
      setActiveTab('appointments');
    } catch (error) {
      console.error('Error booking appointment:', error);
      setBanner({ type: 'error', text: `Failed to book appointment: ${error.message}` });
    } finally {
      setBookingLoading(false);
    }
  };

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
          dateOfBirth: profileData.dateOfBirth || undefined,
          gender: profileData.gender || undefined,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to update profile');
      }

      const updated = await response.json();
      setProfileData((prev) => ({
        ...prev,
        name: updated.name || prev.name,
        email: updated.email || prev.email,
        phone: updated.phone || '',
        address: updated.address || '',
        dateOfBirth: updated.dateOfBirth ? new Date(updated.dateOfBirth).toISOString().split('T')[0] : '',
        gender: updated.gender || '',
      }));
      setProfileStatus({ type: 'success', text: 'Your profile has been updated.' });
    } catch (error) {
      setProfileStatus({ type: 'error', text: error.message });
    } finally {
      setProfileSaving(false);
    }
  };

  const activeAppointments = appointments.filter((apt) =>
    ['scheduled', 'confirmed', 'in-progress', 'rescheduled'].includes(apt.status)
  );
  const completedAppointments = appointments.filter((apt) => apt.status === 'completed');
  const prescriptionAppointments = appointments.filter(
    (apt) => apt.prescription && (apt.prescription.notes || apt.prescription.medications)
  );

  const getInitials = (name = '') =>
    name
      .replace(/^Dr\.\s*/i, '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase())
      .join('') || 'U';

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setMobileSidebarOpen(false);
    setBanner(null);
    if (['overview', 'appointments', 'prescriptions', 'messages'].includes(tabId)) {
      loadDashboardData();
    }
  };

  const currentNav = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];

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
          {/* Patient Identity Card */}
          <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-600 p-4 text-white shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center font-bold text-base flex-shrink-0">
                {getInitials(profileData.name || user?.name)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{profileData.name || user?.name || 'Patient'}</p>
                <p className="text-xs text-blue-100 truncate">{profileData.email || user?.email}</p>
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-[11px]">
              <span className="uppercase tracking-wider font-semibold text-emerald-100">Patient Portal</span>
              <span className="px-2 py-0.5 rounded-full bg-white/20 font-semibold">Active</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1" aria-label="Patient dashboard navigation">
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
                  {item.id === 'prescriptions' && prescriptionAppointments.length > 0 && (
                    <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-emerald-100 text-emerald-700">
                      {prescriptionAppointments.length}
                    </span>
                  )}
                  {item.id === 'appointments' && activeAppointments.length > 0 && (
                    <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-blue-100 text-blue-700">
                      {activeAppointments.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Bottom CTA */}
        <div className="p-4 border-t border-slate-100">
          <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3.5">
            <p className="text-xs font-semibold text-emerald-900">Need a consultation?</p>
            <p className="text-[11px] text-emerald-700 mt-0.5 mb-2.5">
              Book directly with a verified specialist.
            </p>
            <button
              type="button"
              onClick={() => handleSelectTab('book')}
              className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
            >
              + New Appointment
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Top Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open dashboard menu"
                className="lg:hidden p-2.5 rounded-xl bg-white border border-blue-100 text-slate-700 hover:bg-blue-50 shadow-sm"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  Patient Dashboard
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  {currentNav.label}
                </h1>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => handleSelectTab('doctors')}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-blue-700 bg-white border border-blue-200 hover:bg-blue-50 transition-colors"
              >
                Find Doctors
              </button>
              <button
                type="button"
                onClick={() => handleSelectTab('book')}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-sm shadow-blue-600/20 transition-colors"
              >
                + Book Appointment
              </button>
            </div>
          </div>

          {/* Feedback Banner */}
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
                      Welcome back
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold mt-1">
                      Hello, {profileData.name || user?.name || 'Patient'}
                    </h2>
                    <p className="text-sm text-blue-100 mt-1.5 max-w-xl">
                      Track your upcoming consultations, connect with your doctors, and review your
                      digital prescriptions in one place.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('book')}
                    className="self-start md:self-auto px-5 py-2.5 rounded-xl bg-white text-blue-700 font-semibold text-sm hover:bg-blue-50 shadow-sm transition-colors"
                  >
                    Schedule Consultation
                  </button>
                </div>
              </div>

              {/* Statistics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Active Appointments
                      </p>
                      <p className="text-3xl font-bold text-slate-900 mt-1">
                        {activeAppointments.length}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-xs text-blue-600 font-medium mt-3">
                    Scheduled, confirmed &amp; active
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Completed Visits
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
                    Total finished consultations
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Prescriptions
                      </p>
                      <p className="text-3xl font-bold text-slate-900 mt-1">
                        {prescriptionAppointments.length}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 font-medium mt-3">
                    Clinical notes &amp; medications
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Available Doctors
                      </p>
                      <p className="text-3xl font-bold text-slate-900 mt-1">{doctors.length}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-xs text-emerald-700 font-medium mt-3">
                    Verified specialists online
                  </p>
                </div>
              </div>

              {/* Recent Appointments + Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Recent Appointments</h3>
                      <p className="text-xs text-slate-500">
                        Latest bookings and consultation status
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('appointments')}
                      className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Manage all →
                    </button>
                  </div>

                  {loadingData ? (
                    <div className="py-10 text-center text-sm text-slate-500">
                      Loading your appointments...
                    </div>
                  ) : appointments.length === 0 ? (
                    <div className="rounded-xl bg-blue-50/50 border border-blue-100 p-8 text-center">
                      <p className="text-sm font-semibold text-slate-800">No appointments yet</p>
                      <p className="text-xs text-slate-500 mt-1 mb-4">
                        Find a verified specialist and schedule your first consultation.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleSelectTab('doctors')}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                      >
                        Browse Doctors
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {appointments.slice(0, 4).map((apt) => (
                        <div
                          key={apt.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 hover:border-blue-200 transition-colors"
                        >
                          <div className="flex items-start space-x-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 font-bold text-sm flex items-center justify-center flex-shrink-0">
                              {getInitials(apt.doctorName)}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900 text-sm">{apt.doctorName}</p>
                              <p className="text-xs text-slate-500">
                                {apt.date} at {apt.time} &bull; {apt.specialization}
                              </p>
                              {apt.reason && (
                                <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                                  {apt.reason}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2.5 self-start sm:self-center">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${getStatusBadgeClasses(
                                apt.status
                              )}`}
                            >
                              {apt.status}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedAppointmentForChat(apt);
                                setActiveTab('messages');
                              }}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors"
                            >
                              Message
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick Actions Card */}
                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
                  <h3 className="text-lg font-bold text-slate-900">Quick Actions</h3>
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => handleSelectTab('doctors')}
                      className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-blue-200 hover:bg-blue-50/50 transition-all text-left"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Find a Specialist</p>
                        <p className="text-xs text-slate-500">Filter by medical field</p>
                      </div>
                      <span className="text-blue-600 font-bold">→</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('prescriptions')}
                      className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-emerald-200 hover:bg-emerald-50/50 transition-all text-left"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">View Prescriptions</p>
                        <p className="text-xs text-slate-500">
                          {prescriptionAppointments.length} record(s) available
                        </p>
                      </div>
                      <span className="text-emerald-600 font-bold">→</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('documents')}
                      className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-blue-200 hover:bg-blue-50/50 transition-all text-left"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Upload Medical Reports</p>
                        <p className="text-xs text-slate-500">Share labs &amp; scans securely</p>
                      </div>
                      <span className="text-blue-600 font-bold">→</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('profile')}
                      className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-emerald-200 hover:bg-emerald-50/50 transition-all text-left"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Update My Profile</p>
                        <p className="text-xs text-slate-500">Keep contact details current</p>
                      </div>
                      <span className="text-emerald-600 font-bold">→</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. FIND DOCTORS SECTION */}
          {activeTab === 'doctors' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-7">
                    <label htmlFor="doctorSearch" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      Search Doctor
                    </label>
                    <input
                      id="doctorSearch"
                      type="text"
                      value={doctorSearch}
                      onChange={(e) => setDoctorSearch(e.target.value)}
                      placeholder="Search by doctor name or specialty..."
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="md:col-span-5">
                    <label htmlFor="specialization" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      Filter by Specialization
                    </label>
                    <select
                      id="specialization"
                      value={selectedSpecialization}
                      onChange={(e) => setSelectedSpecialization(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">All Specializations</option>
                      {SPECIALTIES.map((spec) => (
                        <option key={spec} value={spec}>
                          {spec}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {loadingData ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse space-y-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-xl bg-slate-200" />
                        <div className="space-y-2 flex-1">
                          <div className="h-4 bg-slate-200 rounded w-2/3" />
                          <div className="h-3 bg-slate-200 rounded w-1/2" />
                        </div>
                      </div>
                      <div className="h-10 bg-slate-200 rounded-xl" />
                    </div>
                  ))}
                </div>
              ) : filteredDoctors.length === 0 ? (
                <div className="bg-white rounded-2xl border border-blue-100 p-10 text-center shadow-sm">
                  <p className="text-slate-800 font-semibold text-lg">No doctors found.</p>
                  <p className="text-slate-500 text-sm mt-1">
                    {doctors.length === 0
                      ? 'No doctors are available at the moment. Please try again later.'
                      : 'No doctors match the selected specialization or search query.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredDoctors.map((doctor) => (
                    <div
                      key={doctor.id}
                      className="bg-white rounded-2xl border border-slate-200/90 hover:border-blue-200 shadow-sm hover:shadow-md transition-all p-6 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <div className="flex items-center space-x-3.5">
                            <div className="w-13 h-13 w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 text-white flex items-center justify-center font-bold text-base shadow-sm flex-shrink-0">
                              {getInitials(doctor.name)}
                            </div>
                            <div>
                              <h3 className="text-base font-bold text-slate-900">{doctor.name}</h3>
                              <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                                {doctor.specialization}
                              </span>
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Verified
                          </span>
                        </div>

                        <div className="space-y-1.5 text-sm text-slate-600 mb-3">
                          {doctor.qualification && (
                            <p>
                              <span className="font-medium text-slate-800">Qualification:</span>{' '}
                              {doctor.qualification}
                            </p>
                          )}
                          <p>
                            <span className="font-medium text-slate-800">Experience:</span>{' '}
                            {doctor.experience}
                          </p>
                          <p>
                            <span className="font-medium text-slate-800">Rating:</span> ⭐ {doctor.rating}/5
                          </p>
                          {doctor.consultationFee > 0 && (
                            <p>
                              <span className="font-medium text-slate-800">Fee:</span> $
                              {doctor.consultationFee}
                            </p>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-2 mb-5">{doctor.bio}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setBookingForm({ ...bookingForm, doctorId: doctor.id });
                          setActiveTab('book');
                        }}
                        className="w-full bg-blue-600 text-white py-2.5 px-4 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
                      >
                        Book Appointment
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. BOOK APPOINTMENT SECTION */}
          {activeTab === 'book' && (
            <div className="max-w-2xl">
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-slate-900">Schedule a Consultation</h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Select your specialist, preferred date/time, and describe your symptoms.
                  </p>
                </div>

                <form onSubmit={handleBookingSubmit} className="space-y-5">
                  <div>
                    <label htmlFor="doctorId" className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Select Doctor
                    </label>
                    <select
                      id="doctorId"
                      value={bookingForm.doctorId}
                      onChange={(e) => setBookingForm({ ...bookingForm, doctorId: e.target.value })}
                      className="block w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Choose a doctor</option>
                      {doctors.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>
                          {doctor.name} - {doctor.specialization}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="date" className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Date
                      </label>
                      <input
                        type="date"
                        id="date"
                        value={bookingForm.date}
                        onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                        className="block w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="time" className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Time Slot
                      </label>
                      <select
                        id="time"
                        value={bookingForm.time}
                        onChange={(e) => setBookingForm({ ...bookingForm, time: e.target.value })}
                        className="block w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value="">Select time</option>
                        <option value="09:00 AM">09:00 AM</option>
                        <option value="10:00 AM">10:00 AM</option>
                        <option value="11:00 AM">11:00 AM</option>
                        <option value="02:00 PM">02:00 PM</option>
                        <option value="03:00 PM">03:00 PM</option>
                        <option value="04:00 PM">04:00 PM</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reason" className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Reason for Visit
                    </label>
                    <textarea
                      id="reason"
                      value={bookingForm.reason}
                      onChange={(e) => setBookingForm({ ...bookingForm, reason: e.target.value })}
                      rows="4"
                      className="block w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Describe your symptoms or reason for consultation"
                      required
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={bookingLoading}
                      className="flex-1 bg-blue-600 text-white py-2.5 px-6 rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors"
                    >
                      {bookingLoading ? 'Booking...' : 'Book Appointment'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('doctors')}
                      className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* 4. MY APPOINTMENTS SECTION */}
          {activeTab === 'appointments' && (
            <div className="space-y-6">
              {/* Quick Status Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-blue-100 p-4 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase">Total Bookings</p>
                    <p className="text-2xl font-bold text-slate-900">{appointments.length}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                    All
                  </span>
                </div>
                <div className="bg-white rounded-2xl border border-emerald-100 p-4 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase">Active / Upcoming</p>
                    <p className="text-2xl font-bold text-slate-900">{activeAppointments.length}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                    Active
                  </span>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase">Completed</p>
                    <p className="text-2xl font-bold text-slate-900">{completedAppointments.length}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                    Done
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
                <AppointmentManagement />
              </div>
            </div>
          )}

          {/* 5. PRESCRIPTIONS SECTION */}
          {activeTab === 'prescriptions' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">Digital Prescriptions</h2>
                    <p className="text-sm text-slate-500">
                      Medications, clinical notes, and follow-up dates provided by your doctors.
                    </p>
                  </div>
                  <span className="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {prescriptionAppointments.length} Prescription(s)
                  </span>
                </div>

                {prescriptionAppointments.length === 0 ? (
                  <div className="rounded-2xl bg-blue-50/50 border border-blue-100 p-10 text-center">
                    <p className="text-base font-semibold text-slate-800">No prescriptions yet</p>
                    <p className="text-sm text-slate-500 mt-1 mb-4">
                      Prescriptions added by your doctor after a consultation will appear here.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('appointments')}
                      className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                    >
                      View My Appointments
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {prescriptionAppointments.map((apt) => (
                      <div
                        key={apt.id}
                        className="rounded-2xl border border-slate-200 hover:border-emerald-200 bg-gradient-to-b from-white to-emerald-50/20 p-5 shadow-sm space-y-4"
                      >
                        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                          <div>
                            <h3 className="font-bold text-slate-900">{apt.doctorName}</h3>
                            <p className="text-xs text-slate-500">
                              {apt.specialization} &bull; {apt.date} at {apt.time}
                            </p>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${getStatusBadgeClasses(
                              apt.status
                            )}`}
                          >
                            {apt.status}
                          </span>
                        </div>

                        {apt.prescription?.medications && (
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-1">
                              Medications &amp; Dosage
                            </p>
                            <p className="text-sm text-slate-800 bg-blue-50/60 border border-blue-100 rounded-xl p-3 whitespace-pre-line">
                              {apt.prescription.medications}
                            </p>
                          </div>
                        )}

                        {apt.prescription?.notes && (
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-1">
                              Clinical Notes
                            </p>
                            <p className="text-sm text-slate-700 whitespace-pre-line">
                              {apt.prescription.notes}
                            </p>
                          </div>
                        )}

                        {apt.prescription?.followUpDate && (
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                            <span className="text-slate-500 font-medium">Recommended Follow-up:</span>
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-semibold">
                              {apt.prescription.followUpDate}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. MEDICAL DOCUMENTS SECTION */}
          {activeTab === 'documents' && (
            <div className="space-y-6">
              <DocumentUpload />
            </div>
          )}

          {/* 7. MESSAGES SECTION */}
          {activeTab === 'messages' && (
            <div>
              {appointments.length === 0 ? (
                <div className="bg-white rounded-2xl border border-blue-100 p-10 text-center shadow-sm">
                  <p className="text-base font-semibold text-slate-800">No conversations yet</p>
                  <p className="text-sm text-slate-500 mt-1 mb-4">
                    Book an appointment to start messaging with your assigned doctor.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('book')}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                  >
                    Book an Appointment
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Appointment Selector */}
                  <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 h-fit">
                    <h2 className="text-base font-bold text-slate-900 mb-1">Your Consultations</h2>
                    <p className="text-xs text-slate-500 mb-4">
                      Select an appointment to chat with your doctor
                    </p>
                    <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                      {appointments.map((apt) => {
                        const isSelected = selectedAppointmentForChat?.id === apt.id;
                        return (
                          <button
                            key={apt.id}
                            type="button"
                            onClick={() => setSelectedAppointmentForChat(apt)}
                            className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                              isSelected
                                ? 'border-blue-500 bg-blue-50/70 shadow-sm'
                                : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-semibold text-sm text-slate-900">{apt.doctorName}</p>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border capitalize ${getStatusBadgeClasses(
                                  apt.status
                                )}`}
                              >
                                {apt.status}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-1">
                              {apt.date} at {apt.time}
                            </p>
                            {apt.reason && (
                              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                                {apt.reason}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Chat Panel */}
                  <div className="lg:col-span-7">
                    {selectedAppointmentForChat ? (
                      <MessagingPanel
                        appointmentId={selectedAppointmentForChat.id}
                        otherUserId={
                          selectedAppointmentForChat.doctorUserId ||
                          doctors.find((d) => d.id === selectedAppointmentForChat.doctorId)?.userId
                        }
                        otherUserName={selectedAppointmentForChat.doctorName}
                      />
                    ) : (
                      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm h-[400px] lg:h-[600px] flex flex-col items-center justify-center p-8 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                          </svg>
                        </div>
                        <p className="text-base font-bold text-slate-900">Select an Appointment</p>
                        <p className="text-sm text-slate-500 mt-1 max-w-xs">
                          Choose a consultation on the left to view messages or reply to your doctor.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 8. PATIENT PROFILE SECTION */}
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
                  <span
                    className={`self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold border ${
                      profileData.isVerified
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                    }`}
                  >
                    {profileData.isVerified ? 'Verified Account' : 'Patient Account'}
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
                  <p className="text-sm text-slate-500 py-6">Loading profile details...</p>
                ) : (
                  <form onSubmit={handleProfileSave} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="profile-name" className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Full Name
                        </label>
                        <input
                          id="profile-name"
                          type="text"
                          required
                          value={profileData.name}
                          onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="profile-email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Email Address
                        </label>
                        <input
                          id="profile-email"
                          type="email"
                          required
                          value={profileData.email}
                          onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label htmlFor="profile-phone" className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Phone Number
                        </label>
                        <input
                          id="profile-phone"
                          type="tel"
                          value={profileData.phone}
                          onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                          placeholder="+1 555 000 0000"
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="profile-dob" className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Date of Birth
                        </label>
                        <input
                          id="profile-dob"
                          type="date"
                          value={profileData.dateOfBirth}
                          onChange={(e) => setProfileData({ ...profileData, dateOfBirth: e.target.value })}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="profile-gender" className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Gender
                        </label>
                        <select
                          id="profile-gender"
                          value={profileData.gender}
                          onChange={(e) => setProfileData({ ...profileData, gender: e.target.value })}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Select gender</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="profile-address" className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Address
                      </label>
                      <textarea
                        id="profile-address"
                        rows="3"
                        value={profileData.address}
                        onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                        placeholder="Enter your residential address"
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="submit"
                        disabled={profileSaving}
                        className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 shadow-sm transition-colors"
                      >
                        {profileSaving ? 'Saving...' : 'Save Profile'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default PatientDashboard;
