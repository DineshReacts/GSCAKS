import { auth } from './firebase';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api').replace(/\/+$/, '');
const TOKEN_STORAGE_KEY = 'gs_auth_token_v1';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

async function getAuthHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  if (auth?.currentUser) {
    try {
      const token = await auth.currentUser.getIdToken();
      headers.Authorization = `Bearer ${token}`;
      return headers;
    } catch {
      // fall through to stored database session token
    }
  }
  const localToken = getStoredToken();
  if (localToken) {
    headers.Authorization = `Bearer ${localToken}`;
  }
  return headers;
}

function formatErrorMessage(data, status) {
  if (typeof data === 'object' && data !== null && data.detail) {
    if (typeof data.detail === 'string') return data.detail;
    if (Array.isArray(data.detail)) {
      return data.detail
        .map((err) => err?.msg || JSON.stringify(err))
        .join('. ');
    }
  }
  if (typeof data === 'string' && data.trim()) return data;
  return `Request failed (${status})`;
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
    throw new Error(formatErrorMessage(data, res.status));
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
  registerUser: (payload) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  loginUser: (payload) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  forgotPassword: (payload) => apiRequest('/auth/forgot-password', { method: 'POST', body: JSON.stringify(payload) }),
  syncUser: (payload) => apiRequest('/auth/sync-user', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => apiRequest('/auth/me'),
  updateProfile: (payload) => apiRequest('/auth/me', { method: 'PATCH', body: JSON.stringify(payload) }),
  submitContact: (payload) => apiRequest('/contact', { method: 'POST', body: JSON.stringify(payload) }),
  getSettings: () => apiRequest('/settings'),
  adminDashboard: () => apiRequest('/admin/dashboard'),
  adminOrders: () => apiRequest('/admin/orders'),
  adminProducts: () => apiRequest('/admin/products'),
  updateAdminSettings: (payload) =>
    apiRequest('/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }),
};
