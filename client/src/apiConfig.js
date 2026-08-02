// Centralized API Base URL configuration with auto-detection for local & production deployment
const RENDER_BACKEND_URL = 'https://nova-education-api.onrender.com/api';

const isLocalhost = Boolean(
  typeof window !== 'undefined' && (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '[::1]' ||
    window.location.hostname.match(/^127(?:\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)){3}$/)
  )
);

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 
  (isLocalhost ? 'http://localhost:5000/api' : RENDER_BACKEND_URL)
).replace(/\/+$/, '');

export const SERVER_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, '');

export const getImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:')) return url;
  return `${SERVER_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};
