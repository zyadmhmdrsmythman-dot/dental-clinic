import { request } from './api';

export const appointmentService = {
  // Get available slots for a given date (YYYY-MM-DD)
  getAvailableSlots: (date) => {
    return request(`/appointments/available-slots?date=${encodeURIComponent(date)}`);
  },

  // Create a new patient appointment
  createAppointment: (appointmentData) => {
    return request('/appointments', {
      method: 'POST',
      body: JSON.stringify(appointmentData),
    });
  },

  // Get appointments for the authenticated patient
  getMyAppointments: () => {
    return request('/appointments/my-appointments');
  },

  // Admin: Get all appointments with optional filters
  getAllAppointments: ({ status, date, search } = {}) => {
    const params = new URLSearchParams();
    if (status && status !== 'all') params.append('status', status);
    if (date) params.append('date', date);
    if (search) params.append('search', search);
    return request(`/appointments?${params.toString()}`);
  },

  // Admin/User: Update appointment status (pending, confirmed, completed, cancelled)
  updateStatus: (id, status) => {
    return request(`/appointments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  // Admin: Delete appointment
  deleteAppointment: (id) => {
    return request(`/appointments/${id}`, {
      method: 'DELETE',
    });
  },
};
