import api, { setAuthToken } from './api';

export async function login(email, password) {
  const res = await api.post('/api/auth/login', { email, password });
  const data = res.data;
  const token = data?.token || data?.accessToken || data?.access_token || null;
  if (!token) throw new Error('No token returned from login');
  setAuthToken(token);
  return data;
}

export function logout() {
  setAuthToken(null);
}

export function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('tritorc_token');
}

export function isAuthenticated() {
  return !!getToken();
}

// Who is logged in, read from the token's payload (display and button visibility only;
// the backend still checks the role on every request).
export function getUser() {
  const token = getToken();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return { email: payload.email || '', role: payload.role || '' };
  } catch (e) {
    return null;
  }
}

// The roles the backend allows to change statuses, send replies and export.
export function canEdit(role) {
  return ['superadmin', 'admin', 'editor'].includes(role);
}

// The roles the backend allows to edit the reply templates.
export function canManageTemplates(role) {
  return ['superadmin', 'admin'].includes(role);
}

// The classic dashboard stores its login as "access_token"; use it for the screens that read "tritorc_token".
export function setAuthTokenFromLegacy() {
  if (typeof window === 'undefined') return;
  const legacy = localStorage.getItem('access_token');
  if (legacy) localStorage.setItem('tritorc_token', legacy);
}
