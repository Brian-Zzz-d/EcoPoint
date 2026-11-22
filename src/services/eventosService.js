import { del, get, post } from './api';

export const getEventos = () => get('/eventos');
export const getEvento = (id) => get(`/eventos/${id}`);
export const createEvento = (payload) => post('/eventos', payload);

export const getInscripciones = () => get('/inscripciones');
export const getInscripcionesEvento = (idEvento) => get(`/inscripciones/evento/${idEvento}`);
export const getInscripcionesUsuario = (idUsuario) => get(`/inscripciones/usuario/${idUsuario}`);
export const inscribir = (idUsuario, idEvento) => post('/inscripciones', { idUsuario, idEvento });
export const cancelarInscripcion = (idUsuario, idEvento) => del(`/inscripciones/${idUsuario}/${idEvento}`);

// "sáb, 24 oct · 10:00"
export function formatEventDate(ev) {
  const date = new Date(`${ev.fecha}T00:00`).toLocaleDateString('es-ES', {
    weekday: 'short', day: 'numeric', month: 'short',
  });
  return `${date} · ${String(ev.hora).slice(0, 5)}`;
}