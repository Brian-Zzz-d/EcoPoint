import { get } from './api';

export const WASTE_CATEGORIES = ['Todos', 'Envases', 'Papel', 'Vidrio', 'Orgánico', 'Especiales', 'Resto'];
export const MAX_QUERY_LENGTH = 50;

const QUERY_RE = /^[\p{L}\p{N}\s.,'-]*$/u;

// El back solo guarda nombre y categoría: contenedor y color se deducen de la categoría
export const BIN_BY_CATEGORY = {
  Envases: { bin: 'Amarillo', binColor: 'var(--bin-amarillo)', textColor: '#1F2A24', desc: 'Envases y plásticos' },
  Papel: { bin: 'Azul', binColor: 'var(--bin-azul)', textColor: '#FFFFFF', desc: 'Papel y cartón' },
  Vidrio: { bin: 'Verde', binColor: 'var(--bin-verde)', textColor: '#FFFFFF', desc: 'Vidrio' },
  Orgánico: { bin: 'Marrón', binColor: 'var(--bin-marron)', textColor: '#FFFFFF', desc: 'Orgánico' },
  Especiales: { bin: 'Punto Limpio', binColor: 'var(--bin-rojo)', textColor: '#FFFFFF', desc: 'Residuo especial' },
  Resto: { bin: 'Gris', binColor: 'var(--bin-gris)', textColor: '#FFFFFF', desc: 'Fracción resto' },
};

function toWasteItem(residuo) {
  const bin = BIN_BY_CATEGORY[residuo.categoria] ?? BIN_BY_CATEGORY.Resto;
  return { id: residuo.idResiduo, name: residuo.nombre, category: residuo.categoria, ...bin };
}

// Devuelve '' si el texto es válido, o el mensaje de error. El texto vacío es válido (lista todo).
export function validateQuery(text) {
  const value = text.trim();
  if (value.length === 0) return '';
  if (value.length < 2) return 'Escribe al menos 2 caracteres para buscar.';
  if (!QUERY_RE.test(value)) return 'Solo se permiten letras, números y espacios. Quita los símbolos especiales.';
  return '';
}

//   GET /residuos | /residuos/buscar?nombre=... | /residuos/categoria/{cat}
export async function searchWaste({ query, category }) {
  const text = query.trim();
  const hasCategory = category !== 'Todos';

  let url = '/residuos';
  if (text) url = `/residuos/buscar?nombre=${encodeURIComponent(text)}`;
  else if (hasCategory) url = `/residuos/categoria/${encodeURIComponent(category)}`;

  const residuos = await get(url);
  const filtered = text && hasCategory ? residuos.filter((r) => r.categoria === category) : residuos;
  return filtered.map(toWasteItem);
}

// Simula un escaneo: elige un residuo cualquiera del catálogo real
export async function pickRandomWaste() {
  const items = await searchWaste({ query: '', category: 'Todos' });
  if (items.length === 0) throw new Error('No hay residuos en el catálogo.');
  return items[Math.floor(Math.random() * items.length)];
}