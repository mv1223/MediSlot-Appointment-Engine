const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export function fetchHospitals() {
  return request('/hospitals');
}

export function fetchDoctors({ hospitalId, specialization, search } = {}) {
  const params = new URLSearchParams();
  if (hospitalId && hospitalId !== 'all') params.set('hospitalId', hospitalId);
  if (specialization && specialization !== 'All') params.set('specialization', specialization);
  if (search && search.trim()) params.set('search', search.trim());

  const query = params.toString();
  return request(query ? `/doctors?${query}` : '/doctors');
}

export function fetchDoctorById(doctorId) {
  return request(`/doctors/${doctorId}`);
}

export function fetchAppointmentsByDate(doctorId, date) {
  const tzOffset = new Date().getTimezoneOffset();
  const params = new URLSearchParams({
    doctorId,
    date,
    tzOffset: String(tzOffset),
  });
  return request(`/appointments?${params.toString()}`);
}

export function createAppointment(payload) {
  return request('/appointments', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchPatientAppointments(phone) {
  return request(`/appointments/patient/${encodeURIComponent(phone.trim())}`);
}

export function cancelAppointment(appointmentId) {
  return request(`/appointments/${appointmentId}/cancel`, {
    method: 'PATCH',
  });
}
