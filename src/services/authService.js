import { get, post, put } from './api';

// Claves para guardar la sesión en localStorage
const USER_KEY = 'ecopoint_user';
const TOKEN_KEY = 'ecopoint_token';

// Expresión regular para validar el formato de correo electrónico
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Longitud mínima de las contraseñas
export const MIN_PASSWORD = 8;

// Comprueba si un correo ya está registrado
export async function emailExists(correo) {
  const { exists } = await get(`/usuarios/existe?correo=${encodeURIComponent(correo)}`);
  return exists;
}

// Registra un nuevo usuario
export function registerUser({ nombre, correo, cp, contrasena }) {
  return post('/usuarios', { nombre, correo, cp, contrasena });
}

// Inicia sesión y guarda el token y el usuario (con su idUsuario) en localStorage
export async function loginUser({ correo, contrasena }) {
  const data = await post('/usuarios/login', { correo, contrasena });
  // El login no devuelve idUsuario: lo buscamos por correo en la lista de usuarios
  const usuarios = await get('/usuarios');
  const found = usuarios.find((u) => u.correo.toLowerCase() === data.user.correo.toLowerCase());
  const user = { ...data.user, idUsuario: found ? found.idUsuario : null };

  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

// Cierra la sesión: borra token y usuario
export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Token de la sesión actual (o null)
export const getToken = () => localStorage.getItem(TOKEN_KEY);

// Devuelve el usuario guardado, o null si no hay sesión
export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export const getUserId = () => getUser()?.idUsuario ?? null;

// Hay sesión si existen token e idUsuario
export const isLoggedIn = () => Boolean(getToken()) && getUserId() !== null;

// Datos del perfil desde el backend
export const getProfile = (id) => get(`/usuarios/${id}`);

// Edita nombre y código postal, y actualiza la sesión guardada
export async function updateProfile(id, { nombre, cp }) {
  const updated = await put(`/usuarios/${id}`, { nombre, cp });
  localStorage.setItem(USER_KEY, JSON.stringify({ ...getUser(), nombre: updated.nombre, cp: updated.cp }));
  return updated;
}