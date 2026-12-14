// API Configuration
const rawApiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').trim().replace(/\/+$/, '');
const API_BASE_URL = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;
export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api$/, '');

export const API_ENDPOINTS = {
  // User endpoints
  USERS: `${API_BASE_URL}/users`,
  USERS_BY_ROLE: (role) => `${API_BASE_URL}/users/role/${role}`,
  USER_BY_ID: (id) => `${API_BASE_URL}/users/${id}`,
  USER_VERIFY: (id) => `${API_BASE_URL}/users/${id}/verify`,
  LOGIN: `${API_BASE_URL}/users/login`,
  REGISTER: `${API_BASE_URL}/users`,

  // Doctor endpoints
  DOCTORS: `${API_BASE_URL}/doctors`,
  DOCTOR_BY_ID: (id) => `${API_BASE_URL}/doctors/${id}`,
  DOCTOR_BY_USER: (userId) => `${API_BASE_URL}/doctors/user/${userId}`,
  DOCTOR_VERIFY: (id) => `${API_BASE_URL}/doctors/${id}/verify`,

  // Appointment endpoints
  APPOINTMENTS: `${API_BASE_URL}/appointments`,
  APPOINTMENT_BY_ID: (id) => `${API_BASE_URL}/appointments/${id}`,
  APPOINTMENTS_BY_DOCTOR: (doctorId) => `${API_BASE_URL}/appointments/doctor/${doctorId}`,
  APPOINTMENTS_BY_PATIENT: (patientId) => `${API_BASE_URL}/appointments/patient/${patientId}`,
  APPOINTMENT_CANCEL: (id) => `${API_BASE_URL}/appointments/${id}/cancel`,
  APPOINTMENT_RESCHEDULE: (id) => `${API_BASE_URL}/appointments/${id}/reschedule`,
  APPOINTMENT_STATUS: (id) => `${API_BASE_URL}/appointments/${id}/status`,

  // Document endpoints
  DOCUMENTS: `${API_BASE_URL}/documents`,
  DOCUMENT_UPLOAD: `${API_BASE_URL}/documents/upload`,
  DOCUMENT_BY_ID: (id) => `${API_BASE_URL}/documents/${id}`,
  DOCUMENT_SHARE: (id) => `${API_BASE_URL}/documents/${id}/share`,
  DOCUMENTS_BY_PATIENT: (patientId) => `${API_BASE_URL}/documents/patient/${patientId}`,

  // Message endpoints
  MESSAGES: `${API_BASE_URL}/messages`,
  MESSAGES_CONVERSATION: `${API_BASE_URL}/messages/conversation`,
  MESSAGES_BULK_READ: `${API_BASE_URL}/messages/bulk/read`,
};

export const getDocumentUrl = (fileUrl) => {
  if (!fileUrl) return '';
  if (/^https?:\/\//i.test(fileUrl)) return fileUrl;
  const normalizedPath = fileUrl.startsWith('/') ? fileUrl : `/${fileUrl}`;
  return `${BACKEND_ORIGIN}${normalizedPath}`;
};

export const getApiUrl = (endpoint) => {
  return endpoint;
};

export default API_BASE_URL;
