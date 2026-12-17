/**
 * Cliente HTTP centralizado para consumir la API REST de NEXUS Esports en Render.
 *
 * Gestiona:
 * - Inyección automática de cabecera `Authorization: Bearer <access_token>` (JWT).
 * - Renovación transparente del token mediante `/api/token/refresh/` ante un 401.
 * - Normalización de respuestas paginadas de DRF (`{ count, results }`) y errores HTTP.
 */

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://esportsnexus.onrender.com/api'
).replace(/\/+$/, '');

const ACCESS_KEY = 'nexus_jwt_access';
const REFRESH_KEY = 'nexus_jwt_refresh';
const USER_KEY = 'nexus_username';

/** Obtiene el token JWT de acceso almacenado en el navegador. */
export function getAccessToken() {
  return localStorage.getItem(ACCESS_KEY);
}

/** Obtiene el nombre de usuario autenticado actualmente. */
export function getStoredUsername() {
  return localStorage.getItem(USER_KEY) || '';
}

/** Guarda los tokens JWT y el usuario tras iniciar sesión. */
export function saveSession({ access, refresh, username }) {
  localStorage.setItem(ACCESS_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
  if (username) localStorage.setItem(USER_KEY, username);
}

/** Limpia la sesión JWT local al cerrar sesión o expirar el refresh token. */
export function clearSession() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
}

/** Extrae un mensaje legible desde los errores JSON de Django REST Framework. */
function parseErrorMessage(data, fallback) {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.detail) return data.detail;
  const parts = Object.entries(data).map(([field, msgs]) => {
    const text = Array.isArray(msgs) ? msgs.join(', ') : String(msgs);
    return `${field}: ${text}`;
  });
  return parts.length ? parts.join(' | ') : fallback;
}

/** Intenta renovar el token de acceso usando el refresh token almacenado. */
async function refreshAccessToken() {
  const refresh = localStorage.getItem(REFRESH_KEY);
  if (!refresh) return null;

  const response = await fetch(`${API_BASE_URL}/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  });

  if (!response.ok) {
    clearSession();
    return null;
  }

  const data = await response.json();
  if (data.access) {
    localStorage.setItem(ACCESS_KEY, data.access);
    return data.access;
  }
  return null;
}

/** Inicia sesión contra `/api/token/` y almacena el par de tokens JWT. */
export async function loginWithJwt(username, password) {
  const response = await fetch(`${API_BASE_URL}/token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      parseErrorMessage(data, 'Credenciales inválidas. Verifica usuario y contraseña.')
    );
  }

  saveSession({ access: data.access, refresh: data.refresh, username });
  return data;
}

/**
 * Ejecuta una petición HTTP asíncrona autenticada con JWT contra la API REST.
 * Soporta GET, POST, PUT, PATCH y DELETE.
 */
export async function apiRequest(endpoint, options = {}) {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${path}`;

  const execute = async (token) => {
    const headers = {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    };

    return fetch(url, {
      ...options,
      headers,
    });
  };

  let response = await execute(getAccessToken());

  // Si el token expiró (401), intentamos renovarlo una vez automáticamente
  if (response.status === 401 && localStorage.getItem(REFRESH_KEY)) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      response = await execute(newToken);
    }
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(
      parseErrorMessage(data, `Error HTTP ${response.status} al consultar ${path}`)
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

/** Normaliza respuestas paginadas (`{ results, count }`) o listas simples de DRF. */
export function extractResults(payload) {
  if (!payload) return { items: [], count: 0 };
  if (Array.isArray(payload)) return { items: payload, count: payload.length };
  return {
    items: Array.isArray(payload.results) ? payload.results : [],
    count: typeof payload.count === 'number' ? payload.count : 0,
  };
}
