import { auth } from './firebase';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

async function getAuthHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  if (auth?.currentUser) {
    try {
      const token = await auth.currentUser.getIdToken();
      headers.Authorization = `Bearer ${token}`;
    } catch {
      // Proceed without token if unavailable
    }
  }
  return headers;
}

export async function apiRequest(path, options = {}) {
  const headers = {
    ...(await getAuthHeaders()),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) return null;

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const message = typeof data === 'object' && data?.detail ? data.detail : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

export const api = {
  getCategories: (type) => apiRequest(`/categories${type ? `?product_type=${type}` : ''}`),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    ).toString();
    return apiRequest(`/products${qs ? `?${qs}` : ''}`);
  },
  getProduct: (idOrSlug) => apiRequest(`/products/${idOrSlug}`),
  createProduct: (payload) => apiRequest('/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) => apiRequest(`/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProduct: (id) => apiRequest(`/products/${id}`, { method: 'DELETE' }),
  createOrder: (payload) => apiRequest('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getMyOrders: () => apiRequest('/orders'),
  updateOrderStatus: (id, status) =>
    apiRequest(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  syncUser: (payload) => apiRequest('/auth/sync-user', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => apiRequest('/auth/me'),
  submitContact: (payload) => apiRequest('/contact', { method: 'POST', body: JSON.stringify(payload) }),
  getSettings: () => apiRequest('/settings'),
  adminDashboard: () => apiRequest('/admin/dashboard'),
  adminOrders: () => apiRequest('/admin/orders'),
  adminProducts: () => apiRequest('/admin/products'),
  updateAdminSettings: (payload) =>
    apiRequest('/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }),
};
