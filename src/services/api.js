const API_BASE = '/api'; // Vite redirige /api a http://localhost:8080 (ver vite.config.js)

// Misma clave que usa authService.js (se lee directo para no crear importaciones circulares)
const TOKEN_KEY = 'ecopoint_token';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status; // 0 = sin conexión
  }
}

export async function request(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        // Si hay sesión, el token viaja en todas las peticiones
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError('No hay conexión con el servidor. Inténtalo de nuevo.', 0);
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // TODO (mañana): cuando el back valide tokens, si status === 401 en una ruta
    // protegida -> borrar la sesión y redirigir a /login.
    // Ahora NO se hace porque el login con contraseña incorrecta también devuelve 401.
    throw new ApiError(data.message || 'Ha ocurrido un error inesperado.', response.status);
  }

  return data;
}

export const get = (path) => request(path);
export const post = (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) });
export const put = (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) });
export const del = (path) => request(path, { method: 'DELETE' });