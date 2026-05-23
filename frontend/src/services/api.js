export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
export const API_BASE_URL = API_URL.replace(/\/api\/?$/, '');

export function getToken() {
  return localStorage.getItem('sisap_token');
}

export function setToken(token) {
  localStorage.setItem('sisap_token', token);
}

export function clearToken() {
  localStorage.removeItem('sisap_token');
  localStorage.removeItem('sisap_user');
  sessionStorage.removeItem('sisap_token');
  sessionStorage.removeItem('sisap_user');
}

async function parseResponse(response) {
  if (response.status === 204) return null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/pdf')) return response.blob();
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Error en la solicitud.');
  }
  return data;
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;

  if (!isFormData && options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      body: isFormData ? options.body : options.body ? JSON.stringify(options.body) : undefined
    });
  } catch (error) {
    if (error instanceof TypeError || error.message === 'Failed to fetch') {
      throw new Error('No se pudo conectar con el servidor. Verifica que el backend este corriendo en el puerto 4000.');
    }
    throw error;
  }

  if (response.status === 401) {
    clearToken();
  }

  return parseResponse(response);
}

export const api = {
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),
  me: () => apiRequest('/auth/me'),
  list: (resource, params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    ).toString();
    return apiRequest(`/${resource}${query ? `?${query}` : ''}`);
  },
  get: (resource, id) => apiRequest(`/${resource}/${id}`),
  create: (resource, payload) => apiRequest(`/${resource}`, { method: 'POST', body: payload }),
  update: (resource, id, payload) => apiRequest(`/${resource}/${id}`, { method: 'PUT', body: payload }),
  remove: (resource, id) => apiRequest(`/${resource}/${id}`, { method: 'DELETE' }),
  uploadEvidence: (formData) => apiRequest('/evidencias', { method: 'POST', body: formData }),
  generateReportPdf: (id) => apiRequest(`/reportes/${id}/pdf`)
};
