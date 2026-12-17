import { request } from './api';

export const scheduleService = {
  // Public & Admin: Get weekly schedule and date overrides
  getSchedule: () => {
    return request('/schedule');
  },

  // Admin: Update a specific day's slots and availability
  updateDaySchedule: (dayOfWeek, data) => {
    return request(`/schedule/${dayOfWeek}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  // Admin: Add date-specific closure or override
  addDateOverride: (overrideData) => {
    return request('/schedule/override', {
      method: 'POST',
      body: JSON.stringify(overrideData),
    });
  },

  // Admin: Remove date override
  deleteDateOverride: (date) => {
    return request(`/schedule/override/${date}`, {
      method: 'DELETE',
    });
  },

  // Admin: Get dashboard stats
  getAdminStats: () => {
    return request('/admin/stats');
  },
};
