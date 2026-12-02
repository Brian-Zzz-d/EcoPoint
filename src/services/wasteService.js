import { get } from './api';

export const WASTE_CATEGORIES = ['Todos', 'Envases', 'Papel', 'Vidrio', 'Orgánico', 'Especiales', 'Resto'];
export const MAX_QUERY_LENGTH = 50;

const QUERY_RE = /^[\p{L}\p{N}\s.,'-]*$/u;

// Genera una imagen vectorial ligera (Data URI) con el icono y color real de cada contenedor
const makeBinImage = (bgHex, label) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="88" height="88" viewBox="0 0 88 88">
      <rect width="88" height="88" rx="18" fill="${bgHex}"/>
      <rect x="24" y="28" width="40" height="44" rx="6" fill="rgba(255,255,255,0.22)"/>
      <rect x="20" y="21" width="48" height="6" rx="3" fill="#FFFFFF"/>
      <rect x="36" y="15" width="16" height="5" rx="2.5" fill="#FFFFFF"/>
      <text x="44" y="55" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#FFFFFF" text-anchor="middle">${label}</text>
    </svg>`
  )}`;

// Contenedor, color e imagen dinámica asociada a cada categoría
export const BIN_BY_CATEGORY = {
  Envases: {
    bin: 'Amarillo',
    binColor: 'var(--bin-amarillo)',
    textColor: '#1F2A24',
    desc: 'Envases y plásticos',
    image: makeBinImage('#FBC02D', 'ENV'),
  },
  Papel: {
    bin: 'Azul',
    binColor: 'var(--bin-azul)',
    textColor: '#FFFFFF',
    desc: 'Papel y cartón',
    image: makeBinImage('#1976D2', 'PAP'),
  },
  Vidrio: {
    bin: 'Verde',
    binColor: 'var(--bin-verde)',
    textColor: '#FFFFFF',
    desc: 'Vidrio',
    image: makeBinImage('#388E3C', 'VID'),
  },
  Orgánico: {
    bin: 'Marrón',
    binColor: 'var(--bin-marron)',
    textColor: '#FFFFFF',
    desc: 'Orgánico',
    image: makeBinImage('#6D4C41', 'ORG'),
  },
  Especiales: {
    bin: 'Punto Limpio',
    binColor: 'var(--bin-rojo)',
    textColor: '#FFFFFF',
    desc: 'Residuo especial',
    image: makeBinImage('#D32F2F', 'ESP'),
  },
  Resto: {
    bin: 'Gris',
    binColor: 'var(--bin-gris)',
    textColor: '#FFFFFF',
    desc: 'Fracción resto',
    image: makeBinImage('#616161', 'RES'),
  },
};

function toWasteItem(residuo) {
  const bin = BIN_BY_CATEGORY[residuo.categoria] ?? BIN_BY_CATEGORY.Resto;
  return { id: residuo.idResiduo, name: residuo.nombre, category: residuo.categoria, ...bin };
}

export function validateQuery(text) {
  const value = text.trim();
  if (value.length === 0) return '';
  if (value.length < 2) return 'Escribe al menos 2 caracteres para buscar.';
  if (!QUERY_RE.test(value)) return 'Solo se permiten letras, números y espacios. Quita los símbolos especiales.';
  return '';
}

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

export async function pickRandomWaste() {
  const items = await searchWaste({ query: '', category: 'Todos' });
  if (items.length === 0) throw new Error('No hay residuos en el catálogo.');
  return items[Math.floor(Math.random() * items.length)];
}