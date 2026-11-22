import { get } from './api';

export const getPuntos = () => get('/puntos');

// Une cada punto limpio con los residuos que admite (relación residuo_punto)
export async function getPuntosConResiduos() {
  const [puntos, residuos] = await Promise.all([get('/puntos'), get('/residuos')]);
  return puntos.map((p) => ({
    ...p,
    residuos: residuos.filter((r) => (r.puntosLimpios || []).some((pl) => pl.idPunto === p.idPunto)),
  }));
}