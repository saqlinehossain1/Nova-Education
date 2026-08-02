// Centralized API configuration
// VITE_API_URL can be set in Netlify environment variables
// Fallback: hardcoded Render production URL

const RENDER_BACKEND_URL = 'https://nova-education-api.onrender.com';

const ensureProtocol = (url) => {
  if (!url) return null;
  const trimmed = url.trim().replace(/\/+$/, '');
  // Add https:// if no protocol is present
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return `https://${trimmed}`;
  }
  return trimmed;
};

const getBaseUrl = () => {
  // 1. Prefer explicit env var set in Netlify dashboard
  const envUrl = ensureProtocol(import.meta.env.VITE_API_URL);
  if (envUrl) {
    // Ensure it ends with /api
    return envUrl.endsWith('/api') ? envUrl : `${envUrl}/api`;
  }

  // 2. Local development
  if (typeof window !== 'undefined' && (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  )) {
    return 'http://localhost:5000/api';
  }

  // 3. Production fallback (Netlify -> Render)
  return `${RENDER_BACKEND_URL}/api`;
};

export const API_BASE_URL = getBaseUrl();
export const SERVER_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, '');

export const getImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:')) return url;
  return `${SERVER_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};
