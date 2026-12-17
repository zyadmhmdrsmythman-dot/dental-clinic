import { request } from './api';

export const userService = {
  syncUser: (user) =>
    request('/users/sync', {
      method: 'POST',
      body: JSON.stringify(user),
    }),

  getRegisteredUsers: ({ search = '', page = 1, limit = 20 } = {}) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) params.append('search', search);
    return request(`/admin/users?${params.toString()}`);
  },

  syncAllUsers: () =>
    request('/admin/users/sync', {
      method: 'POST',
    }),

  setAdmin: (clerkUserId, isAdmin) =>
    request(`/admin/users/${encodeURIComponent(clerkUserId)}/admin`, {
      method: 'PATCH',
      body: JSON.stringify({ isAdmin }),
    }),

  deleteUser: (clerkUserId) =>
    request(`/admin/users/${encodeURIComponent(clerkUserId)}`, {
      method: 'DELETE',
    }),
};
