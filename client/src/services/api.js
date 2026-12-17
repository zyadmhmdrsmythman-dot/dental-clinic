const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';
let clerkTokenGetter = null;

export const setClerkTokenGetter = (getter) => {
  clerkTokenGetter = typeof getter === 'function' ? getter : null;
};

/**
 * Standard fetch wrapper with Admin token and secure Clerk headers injection
 */
export const request = async (endpoint, options = {}) => {
  const clerkToken = clerkTokenGetter ? await clerkTokenGetter() : '';

  const headers = {
    'Content-Type': 'application/json',
    ...(clerkToken && { Authorization: `Bearer ${clerkToken}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({
    success: false,
    message: 'استجابة غير صالحة من الخادم',
  }));

  if (!response.ok) {
    throw new Error(data.message || `خطأ في الخادم (${response.status})`);
  }

  return data;
};
