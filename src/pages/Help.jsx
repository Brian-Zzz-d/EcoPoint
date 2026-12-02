import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';

const HELP_BANNER_IMG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="160" viewBox="0 0 600 160">
    <rect width="600" height="160" rx="16" fill="#2E7D32"/>
    <circle cx="85" cy="80" r="42" fill="rgba(255,255,255,0.16)"/>
    <text x="85" y="92" font-family="Arial, sans-serif" font-size="38" fill="#FFFFFF" text-anchor="middle">♻</text>
    <text x="155" y="72" font-family="Poppins, Arial, sans-serif" font-size="22" font-weight="bold" fill="#FFFFFF">Centro de Ayuda EcoPoint</text>
    <text x="155" y="100" font-family="Inter, Arial, sans-serif" font-size="14" fill="#E8F0EB">Guía rápida de reciclaje, puntos limpios y comunidad</text>
  </svg>`
)}`;

const HELP_PAGES = [
  {
    id: 'inicio-rapido',
    title: '1. Primeros pasos y cuenta',
    keywords: ['registro', 'login', 'cuenta', 'sesión', 'código postal'],
    summary: 'Cómo crear tu cuenta vecinal, iniciar sesión y configurar tu zona.',
    steps: [
      'Pulsa en Regístrate desde la pantalla de acceso e introduce tu nombre, correo electrónico, código postal y una contraseña de al menos 8 caracteres.',
      'El sistema comprueba automáticamente si tu correo ya existe para evitar cuentas duplicadas.',
      'Al iniciar sesión, tu sesión se mantiene activa mediante token de seguridad para registrar escaneos y apuntarte a eventos.',
    ],
  },
  {
    id: 'escaner-buscador',
    title: '2. Escáner y buscador de residuos',
    keywords: ['escáner', 'cámara', 'buscar', 'dónde lo tiro', 'categoría'],
    summary: 'Identifica en segundos en qué contenedor va cada envase o producto.',
    steps: [
      'Usa el botón Escanear producto en Inicio o en la barra inferior para analizar un envase del catálogo.',
      'Si prefieres buscar por nombre, entra en ¿Dónde lo tiro?, escribe al menos 2 caracteres y filtra por categoría (Envases, Papel, Vidrio, Orgánico, Especiales o Resto).',
      'Desde la ficha de resultado puedes registrar la cantidad reciclada en tu historial personal.',
    ],
  },
  {
    id: 'guia-contenedores',
    title: '3. Guía de colores de contenedores',
    keywords: ['amarillo', 'azul', 'verde', 'marrón', 'gris', 'rojo'],
    summary: 'Clasificación oficial de residuos domésticos por color.',
    steps: [
      'Amarillo (Envases): botellas de plástico, latas, briks y envoltorios limpios.',
      'Azul (Papel y cartón): cajas plegadas, periódicos, revistas y folios sin manchas de grasa.',
      'Verde (Vidrio): botellas y tarros de vidrio sin tapón (nunca cristal roto ni cerámica).',
      'Marrón (Orgánico) y Gris (Resto): restos de comida en bolsa compostable al marrón; lo no reciclable al gris.',
    ],
  },
  {
    id: 'puntos-limpios-especiales',
    title: '4. Residuos especiales y Puntos Limpios',
    keywords: ['punto limpio', 'mapa', 'pilas', 'aceite', 'electrónica', 'medicamentos'],
    summary: 'Localiza instalaciones cercanas para residuos peligrosos o voluminosos.',
    steps: [
      'Accede a la pestaña Mapa para ver todos los puntos limpios disponibles y filtra por dirección o tipo de residuo admitido.',
      'Pulsa sobre un pin o tarjeta para ver su horario completo y abrir la ruta directa en Google Maps.',
      'Consulta la sección Residuos especiales para pilas, aceite de cocina, aparatos electrónicos y medicamentos.',
    ],
  },
  {
    id: 'comunidad-quedadas',
    title: '5. Quedadas vecinales y Comunidad',
    keywords: ['comunidad', 'eventos', 'quedada', 'vecinos', 'transporte'],
    summary: 'Organiza viajes compartidos al Punto Limpio con vecinos de tu barrio.',
    steps: [
      'Si el Punto Limpio está lejos, abre la pestaña Comunidad o el aviso del mapa y pulsa el botón + para crear una quedada.',
      'Indica título, fecha, hora, punto de encuentro y el Punto Limpio de destino.',
      'En el detalle de cualquier evento puedes unirte con un clic o cancelar tu asistencia en cualquier momento.',
    ],
  },
  {
    id: 'perfil-offline',
    title: '6. Perfil, accesibilidad y modo offline (PWA)',
    keywords: ['perfil', 'modo oscuro', 'texto grande', 'offline', 'pwa'],
    summary: 'Personaliza la interfaz e instala EcoPoint en tu móvil u ordenador.',
    steps: [
      'En Perfil puedes editar tu nombre y código postal, activar el Modo Oscuro, aumentar el tamaño de letra y gestionar notificaciones; tus cambios quedan guardados automáticamente.',
      'EcoPoint es una Aplicación Web Progresiva (PWA): puedes instalarla desde el navegador en tu pantalla de inicio.',
      'Gracias al Service Worker, la interfaz y los recursos básicos siguen disponibles incluso sin conexión a internet.',
    ],
  },
];

// Normaliza texto (minúsculas y sin tildes) y comprueba si alguna palabra empieza por la búsqueda
const normalize = (str) =>
  str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const matchesWordStart = (text, query) => {
  const words = normalize(text).split(/[^a-z0-9]+/).filter(Boolean);
  return words.some((word) => word.startsWith(query));
};

export default function Help() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState(HELP_PAGES[0].id);

  const q = normalize(query.trim());

  const filteredPages = q
    ? HELP_PAGES.filter(
        (p) =>
          matchesWordStart(p.title, q) ||
          p.keywords.some((kw) => matchesWordStart(kw, q) || normalize(kw).startsWith(q))
      )
    : HELP_PAGES;

  const currentPage = filteredPages.find((p) => p.id === activeId) ?? filteredPages[0] ?? null;

  const handleSearch = (value) => {
    setQuery(value);
    const norm = normalize(value.trim());
    if (norm) {
      const firstMatch = HELP_PAGES.find(
        (p) =>
          matchesWordStart(p.title, norm) ||
          p.keywords.some((kw) => matchesWordStart(kw, norm) || normalize(kw).startsWith(norm))
      );
      if (firstMatch) setActiveId(firstMatch.id);
    }
  };

  return (
    <div className="mobile-view">
      <div className="mobile-body">
        <header className="header-back">
          <button className="back-arrow" onClick={() => navigate(-1)} aria-label="Atrás">
            &lt;
          </button>
          <h1>Centro de Ayuda</h1>
        </header>

        <img
          src={HELP_BANNER_IMG}
          alt="Guía de ayuda de EcoPoint"
          style={{ width: '100%', height: 'auto', borderRadius: '14px', marginBottom: '12px', display: 'block' }}
        />

        {/* Buscador compacto */}
        <div className="wf-search" style={{ padding: '9px 14px', marginBottom: '12px' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            aria-label="Buscar en la ayuda"
            placeholder="Filtrar ayuda por palabra clave..."
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
          />
          {query && (
            <button type="button" className="link-button" onClick={() => handleSearch('')} aria-label="Limpiar">
              ✕
            </button>
          )}
        </div>

        {/* Índice navegable */}
        {filteredPages.length > 0 && (
          <nav aria-label="Índice de ayuda" className="chips-row">
            {filteredPages.map((page) => (
              <button
                key={page.id}
                type="button"
                className={`chip ${currentPage?.id === page.id ? 'active' : ''}`}
                aria-pressed={currentPage?.id === page.id}
                onClick={() => setActiveId(page.id)}
              >
                {page.title}
              </button>
            ))}
          </nav>
        )}

        {!currentPage && (
          <div className="empty-state">
            <p>Sin resultados para “{query}”.</p>
            <button type="button" className="wf-btn-white" onClick={() => handleSearch('')}>
              Mostrar todos los temas
            </button>
          </div>
        )}

        {currentPage && (
          <article
            style={{
              backgroundColor: 'var(--surface-color)',
              border: '1.5px solid var(--border-color)',
              borderRadius: '14px',
              padding: '16px',
              marginBottom: '16px',
            }}
          >
            <h2 style={{ fontSize: '18px', margin: '0 0 6px', color: 'var(--primary-color)' }}>
              {currentPage.title}
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: '0 0 14px' }}>
              {currentPage.summary}
            </p>

            <ol style={{ paddingLeft: '20px', fontSize: '14px', lineHeight: 1.65, margin: '0 0 14px' }}>
              {currentPage.steps.map((step) => (
                <li key={step} style={{ marginBottom: '8px' }}>{step}</li>
              ))}
            </ol>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>Palabras clave:</span>
              {currentPage.keywords.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => handleSearch(kw)}
                  style={{
                    background: 'var(--bg-color)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    padding: '2px 8px',
                    fontSize: '11px',
                    color: 'var(--text-color)',
                    cursor: 'pointer',
                  }}
                >
                  #{kw}
                </button>
              ))}
            </div>
          </article>
        )}

        <button className="wf-btn-green" onClick={() => navigate('/search')}>
          Ir a ¿Dónde lo tiro?
        </button>
        <button className="wf-btn-white" onClick={() => navigate('/home')}>
          Volver al inicio
        </button>
      </div>

      <BottomNav />
    </div>
  );
}