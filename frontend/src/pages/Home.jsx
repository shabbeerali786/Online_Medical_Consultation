import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { API_ENDPOINTS } from '../config/api';
import heroMedicalImg from '../assets/hero-medical.svg';

const SERVICES = [
  {
    title: 'Online Specialist Consultations',
    description:
      'Connect with licensed doctors across Cardiology, Dermatology, Neurology, Pediatrics, Orthopedics, and General Medicine.',
    accent: 'blue',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
      />
    ),
  },
  {
    title: 'Smart Appointment Scheduling',
    description:
      'Book available time slots in seconds, track appointment status in real time, and reschedule or cancel effortlessly.',
    accent: 'emerald',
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
    title: 'Digital Prescriptions & Notes',
    description:
      'Receive structured clinical notes, prescribed medications, and follow-up schedules right inside your patient dashboard.',
    accent: 'blue',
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
    title: 'Secure Medical Documents',
    description:
      'Upload lab reports, X-rays, and MRI scans securely and share selected records directly with your consulting doctor.',
    accent: 'emerald',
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
    title: 'Direct Doctor-Patient Messaging',
    description:
      'Discuss symptoms, clarify medication instructions, and ask follow-up questions through appointment-linked chat.',
    accent: 'blue',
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
    title: 'Verified Medical Professionals',
    description:
      'Every practitioner profile includes verified qualifications and medical license credentials reviewed by administrators.',
    accent: 'emerald',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
      />
    ),
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create Your Account',
    description:
      'Register in under a minute as a patient or licensed physician with role-based dashboard access.',
  },
  {
    step: '02',
    title: 'Choose a Specialist',
    description:
      'Browse verified doctors by medical specialty, qualifications, and years of clinical experience.',
  },
  {
    step: '03',
    title: 'Book Your Time Slot',
    description:
      'Pick a convenient date and time, describe your symptoms, and share relevant lab reports ahead of time.',
  },
  {
    step: '04',
    title: 'Consult & Get Care Plan',
    description:
      'Message your doctor around your appointment and access digital prescriptions and follow-up guidance.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Ananya Sharma',
    visit: 'Cardiology Consultation',
    initials: 'AS',
    quote:
      'Booking my follow-up took less than two minutes. I uploaded my ECG report beforehand, and Dr. Raj reviewed everything promptly with clear medication instructions.',
  },
  {
    name: 'Rahul Verma',
    visit: 'Dermatology Care',
    initials: 'RV',
    quote:
      'The direct messaging feature made all the difference. Instead of waiting weeks for a quick follow-up question, my doctor replied right on my appointment thread.',
  },
  {
    name: 'Meera Nair',
    visit: 'General Medicine',
    initials: 'MN',
    quote:
      'Clean, reassuring interface and very easy for my parents to use. Having prescriptions, reports, and appointment dates in one place gives us real peace of mind.',
  },
];

const SPECIALIZATIONS = [
  'All',
  'Cardiology',
  'Dermatology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'Psychiatry',
  'General Medicine',
];

const Home = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const getAppointmentTarget = () => {
    if (!user) return '/signup';
    switch (user.userType) {
      case 'patient':
        return '/patient/dashboard';
      case 'doctor':
        return '/doctor/dashboard';
      case 'admin':
        return '/admin/dashboard';
      default:
        return '/signup';
    }
  };

  // Smoothly scroll to section when arriving via /#section
  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      }
    }
  }, [location.hash]);

  // Fetch approved featured doctors from backend API
  useEffect(() => {
    let isMounted = true;
    const fetchDoctors = async () => {
      try {
        setLoadingDoctors(true);
        const response = await fetch(API_ENDPOINTS.DOCTORS);
        if (response.ok) {
          const data = await response.json();
          if (isMounted && Array.isArray(data)) {
            setDoctors(data);
          }
        }
      } catch (err) {
        console.error('Error loading featured doctors:', err);
      } finally {
        if (isMounted) {
          setLoadingDoctors(false);
        }
      }
    };

    fetchDoctors();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredDoctors = doctors
    .filter((doc) => selectedSpecialty === 'All' || doc.specialization === selectedSpecialty)
    .slice(0, 6);

  const getInitials = (name = '') =>
    name
      .replace(/^Dr\.\s*/i, '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'DR';

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      return;
    }
    setContactSubmitted(true);
    setContactForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-emerald-50 border-b border-blue-100/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Trusted Online Healthcare Platform</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                Expert Medical Consultations,{' '}
                <span className="text-blue-600">From Home.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Connect with verified doctors, book appointments in minutes, share medical reports
                safely, and receive digital prescriptions—all in one secure medical platform.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-1">
                <Link
                  to={getAppointmentTarget()}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-xl text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20 transition-all"
                >
                  <span>Book an Appointment</span>
                  <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
                <a
                  href="#doctors"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-xl text-base font-semibold text-blue-700 bg-white border border-blue-200 hover:border-blue-300 hover:bg-blue-50/70 transition-all"
                >
                  Browse Specialists
                </a>
              </div>

              {!user && (
                <p className="text-sm text-slate-500">
                  Already registered?{' '}
                  <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700 underline underline-offset-2">
                    Sign in to your account
                  </Link>
                </p>
              )}

              {/* Trust Highlights */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 max-w-lg mx-auto lg:mx-0">
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-blue-600">7+</p>
                  <p className="text-xs sm:text-sm text-slate-600">Medical Specialties</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-emerald-600">100%</p>
                  <p className="text-xs sm:text-sm text-slate-600">Verified Doctors</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-blue-600">24/7</p>
                  <p className="text-xs sm:text-sm text-slate-600">Online Scheduling</p>
                </div>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="lg:col-span-6">
              <div className="relative max-w-xl mx-auto">
                <div className="rounded-3xl bg-white p-2.5 sm:p-3 shadow-xl shadow-blue-900/10 border border-blue-100">
                  <img
                    src={heroMedicalImg}
                    alt="Verified physician consulting with a patient online"
                    className="w-full h-auto rounded-2xl object-cover"
                  />
                </div>

                {/* Floating Stat Card */}
                <div className="hidden sm:flex items-center space-x-3 absolute -bottom-5 left-6 bg-white px-4 py-3 rounded-2xl shadow-lg border border-emerald-100">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Digital Care Workflow</p>
                    <p className="text-sm font-bold text-slate-900">Instant Booking &amp; Prescriptions</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Key Services Section */}
      <section id="services" className="py-16 sm:py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-blue-50 text-blue-700 mb-3">
              Our Services
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
              Complete Virtual Care Under One Roof
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600">
              Designed for seamless coordination between patients and verified medical specialists.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {SERVICES.map((service) => {
              const isBlue = service.accent === 'blue';
              return (
                <div
                  key={service.title}
                  className="group bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 hover:border-blue-200 shadow-sm hover:shadow-md transition-all"
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 ${
                      isBlue
                        ? 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white'
                        : 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white'
                    } transition-colors`}
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      {service.icon}
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{service.title}</h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {service.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. About & How It Works Section */}
      <section id="about" className="py-16 sm:py-20 lg:py-24 bg-gradient-to-b from-slate-50 to-blue-50/40 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* About Overview */}
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-blue-100 shadow-sm mb-14 lg:mb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-700">
                  About Our Platform
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  Healthcare Built Around Trust, Access, and Continuity
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  MediCareConnect bridges the gap between patients and qualified specialists. Whether
                  you need a first opinion, ongoing chronic care follow-ups, or a review of recent
                  lab results, our platform keeps every step organized and accessible.
                </p>
              </div>
              <div className="lg:col-span-5 space-y-3">
                {[
                  'Credential-checked physicians across key specialties',
                  'Appointment conflict prevention & instant status updates',
                  'Centralized medical records shared only with your chosen doctor',
                ].map((point) => (
                  <div
                    key={point}
                    className="flex items-start space-x-3 p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-100"
                  >
                    <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="text-sm font-medium text-slate-800">{point}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* How It Works */}
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-blue-50 text-blue-700 mb-3">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
              Four Simple Steps to Your Consultation
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((item, idx) => (
              <div
                key={item.step}
                className="relative bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col"
              >
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`inline-flex items-center justify-center w-11 h-11 rounded-xl text-sm font-bold ${
                      idx % 2 === 0
                        ? 'bg-blue-600 text-white'
                        : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {item.step}
                  </span>
                  {idx < STEPS.length - 1 && (
                    <span className="hidden lg:inline-block text-slate-300 text-xl font-light">→</span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Doctors Section */}
      <section id="doctors" className="py-16 sm:py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
            <div>
              <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-700 mb-3">
                Featured Specialists
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
                Meet Our Verified Doctors
              </h2>
              <p className="mt-2 text-slate-600">
                Experienced healthcare professionals ready to support your wellness journey.
              </p>
            </div>
            <Link
              to={getAppointmentTarget()}
              className="inline-flex items-center text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              <span>{user ? 'Go to Dashboard' : 'Sign up to book'}</span>
              <svg className="w-4 h-4 ml-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {/* Specialty Filter Pills */}
          <div className="flex flex-wrap gap-2 mb-8">
            {SPECIALIZATIONS.map((specialty) => (
              <button
                key={specialty}
                type="button"
                onClick={() => setSelectedSpecialty(specialty)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  selectedSpecialty === specialty
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                {specialty}
              </button>
            ))}
          </div>

          {loadingDoctors ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((skeleton) => (
                <div
                  key={skeleton}
                  className="rounded-2xl border border-slate-200 p-6 animate-pulse space-y-4"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 rounded-full bg-slate-200" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-slate-200 rounded w-2/3" />
                      <div className="h-3 bg-slate-200 rounded w-1/2" />
                    </div>
                  </div>
                  <div className="h-3 bg-slate-200 rounded w-full" />
                  <div className="h-10 bg-slate-200 rounded-xl w-full" />
                </div>
              ))}
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-10 text-center">
              <p className="text-lg font-semibold text-slate-800">
                {doctors.length === 0
                  ? 'Doctors directory is currently updating.'
                  : `No doctors listed under ${selectedSpecialty} right now.`}
              </p>
              <p className="text-sm text-slate-600 mt-1 mb-5">
                {doctors.length === 0
                  ? 'Create an account or sign in to view live availability in your dashboard.'
                  : 'Try selecting another specialization filter above.'}
              </p>
              {doctors.length === 0 ? (
                <Link
                  to={getAppointmentTarget()}
                  className="inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                >
                  Book an Appointment
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setSelectedSpecialty('All')}
                  className="inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-semibold text-blue-700 bg-white border border-blue-200 hover:bg-blue-50 transition-colors"
                >
                  Show All Specialties
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDoctors.map((doctor) => {
                const doctorName = doctor.user?.name || 'Medical Specialist';
                return (
                  <div
                    key={doctor._id}
                    className="bg-white rounded-2xl border border-slate-200 hover:border-blue-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="flex items-center space-x-3.5">
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 text-white flex items-center justify-center font-bold text-lg shadow-sm flex-shrink-0">
                            {getInitials(doctorName)}
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-slate-900 leading-snug">
                              {doctorName}
                            </h3>
                            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                              {doctor.specialization || 'General Medicine'}
                            </span>
                          </div>
                        </div>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Verified
                        </span>
                      </div>

                      <div className="space-y-1.5 text-sm text-slate-600 mb-4">
                        {doctor.qualification && (
                          <p>
                            <span className="font-medium text-slate-800">Qualification:</span>{' '}
                            {doctor.qualification}
                          </p>
                        )}
                        <p>
                          <span className="font-medium text-slate-800">Experience:</span>{' '}
                          {doctor.experience || 0} years
                        </p>
                        {doctor.consultationFee > 0 && (
                          <p>
                            <span className="font-medium text-slate-800">Consultation Fee:</span>{' '}
                            ${doctor.consultationFee}
                          </p>
                        )}
                      </div>

                      <p className="text-sm text-slate-500 line-clamp-2 mb-5">
                        {doctor.bio || 'Dedicated to providing attentive, evidence-based online medical care.'}
                      </p>
                    </div>

                    <Link
                      to={getAppointmentTarget()}
                      className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                    >
                      Book Appointment
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 5. Patient Testimonials Section */}
      <section className="py-16 sm:py-20 lg:py-24 bg-gradient-to-br from-blue-50/70 via-white to-emerald-50/70 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
            <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-700 mb-3">
              Patient Stories
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
              Trusted by Patients Across Specialties
            </h2>
            <p className="mt-3 text-slate-600">
              Real feedback from patients who manage their consultations and prescriptions online.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {TESTIMONIALS.map((item) => (
              <div
                key={item.name}
                className="bg-white rounded-2xl p-6 sm:p-7 border border-blue-100 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center space-x-1 text-emerald-500 mb-4" aria-label="5 out of 5 stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg key={star} className="w-5 h-5 fill-current" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed mb-6">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <div className="flex items-center space-x-3 pt-4 border-t border-slate-100">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center">
                    {item.initials}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{item.name}</p>
                    <p className="text-xs text-emerald-700 font-medium">{item.visit}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Contact & Support CTA Section */}
      <section id="contact" className="py-16 sm:py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-emerald-600 p-6 sm:p-10 lg:p-12 text-white shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Contact Info */}
              <div className="lg:col-span-6 space-y-5">
                <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-white/15 text-emerald-100">
                  Get in Touch
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight">
                  Need Assistance With Your Consultation?
                </h2>
                <p className="text-blue-100 text-sm sm:text-base leading-relaxed">
                  Our care coordination team helps patients and doctors with onboarding, appointment
                  scheduling, and technical support.
                </p>

                <div className="space-y-3 pt-2 text-sm">
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <span>support@medicareconnect.health</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <span>Support Hours: Mon – Sun, 8:00 AM – 10:00 PM</span>
                  </div>
                </div>
              </div>

              {/* Contact Card */}
              <div className="lg:col-span-6">
                <div className="bg-white text-slate-900 rounded-2xl p-6 sm:p-7 shadow-lg">
                  {contactSubmitted ? (
                    <div className="text-center py-6 space-y-3">
                      <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">Message Received</h3>
                      <p className="text-sm text-slate-600">
                        Thank you for reaching out. Our care support team will respond shortly.
                      </p>
                      <button
                        type="button"
                        onClick={() => setContactSubmitted(false)}
                        className="mt-2 inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold text-blue-600 hover:bg-blue-50 transition-colors"
                      >
                        Send another inquiry
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-4">
                      <h3 className="text-lg font-bold text-slate-900">Send Us a Quick Note</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 mb-1">
                            Your Name
                          </label>
                          <input
                            id="contact-name"
                            type="text"
                            required
                            value={contactForm.name}
                            onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                            placeholder="Full name"
                            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700 mb-1">
                            Email Address
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            required
                            value={contactForm.email}
                            onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                            placeholder="you@example.com"
                            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                      <div>
                        <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-700 mb-1">
                          How can we help?
                        </label>
                        <textarea
                          id="contact-message"
                          rows="3"
                          required
                          value={contactForm.message}
                          onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                          placeholder="Ask about specialties, booking, or doctor verification..."
                          className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2.5 px-5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                      >
                        Send Message
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Professional Footer */}
      <footer className="bg-slate-900 text-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
            {/* Brand */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m6-6H6" />
                  </svg>
                </div>
                <span className="text-lg font-bold text-white">MediCareConnect</span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Accessible online medical consultations connecting patients with verified doctors,
                digital prescriptions, and secure records.
              </p>
            </div>

            {/* Navigation */}
            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
                Explore
              </h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#services" className="hover:text-emerald-400 transition-colors">
                    Key Services
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-emerald-400 transition-colors">
                    About &amp; How It Works
                  </a>
                </li>
                <li>
                  <a href="#doctors" className="hover:text-emerald-400 transition-colors">
                    Find Doctors
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-emerald-400 transition-colors">
                    Contact Support
                  </a>
                </li>
              </ul>
            </div>

            {/* Portals */}
            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
                Patient &amp; Doctor Portals
              </h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to={getAppointmentTarget()} className="hover:text-emerald-400 transition-colors">
                    Book an Appointment
                  </Link>
                </li>
                <li>
                  <Link to="/signup" className="hover:text-emerald-400 transition-colors">
                    Create Account
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-emerald-400 transition-colors">
                    Sign In
                  </Link>
                </li>
              </ul>
            </div>

            {/* Medical Note */}
            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
                Care Notice
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Online consultations are designed for non-emergency medical advice, follow-ups, and
                specialist guidance. In case of a medical emergency, please contact your local
                emergency services immediately.
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <p>&copy; {new Date().getFullYear()} Online Medical Consultation. All rights reserved.</p>
            <p className="text-emerald-400 font-medium">Secure &bull; Verified Specialists &bull; Patient-First</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
