// Centralized API Base URL configuration with auto-detection & URL normalization
const RENDER_BACKEND_URL = 'https://nova-education-api.onrender.com/api';

const isLocalhost = Boolean(
  typeof window !== 'undefined' && (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '[::1]' ||
    window.location.hostname.match(/^127(?:\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)){3}$/)
  )
);

let rawUrl = (
  import.meta.env.VITE_API_URL || 
  (isLocalhost ? 'http://localhost:5000/api' : RENDER_BACKEND_URL)
).trim().replace(/\/+$/, '');

// Smart normalization: ensure /api path is always included
if (!rawUrl.endsWith('/api')) {
  rawUrl = `${rawUrl}/api`;
}

export const API_BASE_URL = rawUrl;
export const SERVER_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, '');

export const getImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:')) return url;
  return `${SERVER_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};
