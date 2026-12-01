const BASE_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Robust API Client wrapper
 * Enforces automatic JWT attachment, multipart handling, and graceful 401 session expiration invalidation.
 */
export async function request(endpoint, options = {}) {
  const token = localStorage.getItem('skillbridge_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  // Handle both fetch 'body' and Axios-style 'data'
  let body = options.body;
  if (!body && options.data !== undefined) {
    body = typeof options.data === 'string' ? options.data : JSON.stringify(options.data);
  }

  // When submitting FormData (multipart), let the browser set boundary automatically
  if (body instanceof FormData) {
    delete headers['Content-Type'];
  }

  const config = {
    ...options,
    headers,
    body,
  };

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    let data;

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { message: text };
    }

    if (!response.ok) {
      // If server returns 401 Unauthorized, automatically clear stale credentials
      if (response.status === 401 && token) {
        console.warn('Session expired or unauthorized. Clearing authentication tokens.');
        localStorage.removeItem('skillbridge_token');
        localStorage.removeItem('skillbridge_user');

        // Only redirect if not already on the login or public landing page
        if (!window.location.pathname.startsWith('/login') && window.location.pathname !== '/') {
          window.location.href = '/login?expired=true';
        }
      }

      const error = new Error(data.message || `Request failed with status ${response.status}`);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    console.error(`API Error on [${config.method || 'GET'}] ${endpoint}:`, err.message);
    throw err;
  }
}

export default request;
