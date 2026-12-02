// Importamos hooks de React: useEffect para peticiones al cargar y useState para estados locales
import { useEffect, useState } from 'react';
// Hook de React Router para navegar programáticamente hacia el detalle del punto o creación de evento
import { useNavigate } from 'react-router-dom';
// Componente reutilizable de navegación inferior (Rúbrica: Componentes y Navegación)
import BottomNav from '../components/BottomNav';
// Servicio que conecta con el Backend para traer los puntos limpios y sus residuos
import { getPuntosConResiduos } from '../services/puntosService';
// Constante con las categorías de residuos disponibles para los botones de filtro
import { WASTE_CATEGORIES } from '../services/wasteService';

// Posiciones fijas en porcentaje para dibujar los pines en el mapa ilustrativo
const PIN_SLOTS = [
  { top: '26%', left: '30%' },
  { top: '66%', left: '24%' },
  { top: '44%', left: '62%' },
  { top: '14%', left: '55%' },
  { top: '70%', left: '66%' },
];

// Subcomponente visual que dibuja el icono SVG del pin en el mapa
const Pin = ({ color }) => (
  <svg width="30" height="36" viewBox="0 0 42 50" fill="none" aria-hidden="true" style={{ color }}>
    <path d="M21 0C9.4 0 0 9.4 0 21C0 34.5 21 50 21 50C21 50 42 34.5 42 21C42 9.4 32.6 0 21 0Z" fill="currentColor" />
    <circle cx="21" cy="20" r="7" fill="#FFFFFF" />
  </svg>
);

export default function CleanPointMap() {
  const navigate = useNavigate();

  // --- ESTADOS DEL COMPONENTE ---
  const [filter, setFilter] = useState('Todos');       // Guarda la categoría seleccionada en los chips
  const [search, setSearch] = useState('');            // Guarda el texto escrito en el buscador
  const [searchError, setSearchError] = useState('');  // Guarda el mensaje de validación del buscador (Rúbrica UX 3)
  const [showModal, setShowModal] = useState(false);   // Controla la apertura del modal de "zona sin punto cercano"
  const [reloadKey, setReloadKey] = useState(0);       // Contador para forzar la recarga si falla el servidor
  const [data, setData] = useState(null);              // Almacena la respuesta del backend (puntos y posibles errores)

  // --- CONEXIÓN CON EL BACKEND (Rúbrica: Resultados de búsqueda/listado desde Backend) ---
  useEffect(() => {
    let ignore = false; // Evita actualizar el estado si el usuario sale de la pantalla antes de que responda
    getPuntosConResiduos()
      .then((puntos) => {
        if (!ignore) setData({ key: reloadKey, puntos, error: null });
      })
      .catch((error) => {
        if (!ignore) setData({ key: reloadKey, puntos: [], error });
      });
    return () => { ignore = true; };
  }, [reloadKey]);

  // Variables derivadas del estado de carga y error
  const loading = data?.key !== reloadKey;
  const error = loading ? null : data.error;

  // --- VALIDACIÓN DEL CAMPO DE BÚSQUEDA (Rúbrica: Validaciones, formatos y mensajes de orientación) ---
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);

    // Validamos que no se introduzcan símbolos extraños en una dirección
    if (/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s,.-]/.test(value)) {
      setSearchError('Usa solo letras, números o comas para buscar una dirección.');
    } else if (value.length > 50) {
      setSearchError('La búsqueda no puede superar los 50 caracteres.');
    } else {
      setSearchError('');
    }
  };

  // --- LÓGICA DE FILTRADO COMBINADO (Texto + Categoría) ---
  const hasActiveFilters = filter !== 'Todos' || search.trim() !== '';

  const puntos = (loading ? [] : data.puntos).filter(
    (p) =>
      // 1. Filtra por categoría de residuo admitido
      (filter === 'Todos' || p.residuos.some((r) => r.categoria === filter)) &&
      // 2. Filtra por coincidencia en la dirección (ignorando mayúsculas/minúsculas)
      (p.direccion ?? '').toLowerCase().includes(search.trim().toLowerCase())
  );

  // Función para restablecer todos los filtros de golpe (Rúbrica: Limpieza de filtros)
  const clearFilters = () => {
    setFilter('Todos');
    setSearch('');
    setSearchError('');
  };

  return (
    <div className="mobile-view">
      <div className="mobile-body">
        {/* CABECERA PRINCIPAL */}
        <header className="header-main">
          <h1>Puntos Limpios</h1>
          {/* Botón superior derecho que simula el aviso de distancia (Modal interactivo) */}
          <button
            onClick={() => setShowModal(true)}
            aria-label="Simular zona sin punto cercano"
            className="link-button"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
          </button>
        </header>

        {/* COMPONENTE DE BÚSQUEDA POR DIRECCIÓN (Rúbrica: Campo de búsqueda identificado y con botón de borrado) */}
        <div className="wf-search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            aria-label="Buscar por dirección"
            aria-invalid={Boolean(searchError)}
            aria-describedby={searchError ? 'search-validation-err' : undefined}
            placeholder="Buscar zona o dirección"
            value={search}
            onChange={handleSearchChange}
          />
          {/* Botón 'X' para limpiar solo el texto de búsqueda */}
          {search && (
            <button
              type="button"
              className="link-button"
              onClick={() => { setSearch(''); setSearchError(''); }}
              aria-label="Borrar búsqueda"
            >
              ✕
            </button>
          )}
        </div>

        {/* MENSAJE DE VALIDACIÓN DEL BUSCADOR (Rúbrica: Mensajes de error y orientación) */}
        {searchError && (
          <p id="search-validation-err" role="alert" className="field-error" style={{ marginTop: '-6px', marginBottom: '10px' }}>
            ⚠️ {searchError}
          </p>
        )}

        {/* CHIPS DE FILTRO POR CATEGORÍA (Rúbrica: Selección de filtros accesible con aria-pressed) */}
        <div className="chips-row">
          {WASTE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={filter === cat}
              className={`chip ${filter === cat ? 'active' : ''}`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ETIQUETAS DE FILTROS ACTIVOS (Rúbrica: Mostrar filtros activos y quitar uno sin perder los demás) */}
        {hasActiveFilters && (
          <div className="active-filters">
            <span className="active-filters-label">Filtros activos:</span>
            {filter !== 'Todos' && (
              <button
                type="button"
                className="filter-tag"
                onClick={() => setFilter('Todos')}
                aria-label={`Quitar filtro: ${filter}`}
              >
                Admite: {filter} <span aria-hidden="true">✕</span>
              </button>
            )}
            {search.trim() && (
              <button
                type="button"
                className="filter-tag"
                onClick={() => { setSearch(''); setSearchError(''); }}
                aria-label={`Quitar filtro de texto: ${search}`}
              >
                Texto: “{search.trim()}” <span aria-hidden="true">✕</span>
              </button>
            )}
            {/* Botón para resetear todos los filtros a la vez */}
            <button type="button" className="link-button" onClick={clearFilters}>Limpiar todo</button>
          </div>
        )}

        {/* MAPA ILUSTRATIVO CON PINES INTERACTIVOS */}
        <div
          style={{
            width: '100%', height: '230px', backgroundColor: 'var(--surface-color)',
            border: '1.5px solid var(--border-color)', borderRadius: '14px',
            position: 'relative', overflow: 'hidden', marginBottom: '14px',
          }}
        >
          {/* Calles decorativas usando variables CSS compatibles con Modo Oscuro */}
          <div style={{ position: 'absolute', top: '52%', left: 0, right: 0, height: '14px', backgroundColor: 'var(--bg-color)' }} />
          <div style={{ position: 'absolute', left: '38%', top: 0, bottom: 0, width: '14px', backgroundColor: 'var(--bg-color)' }} />

          {/* Renderizado de pines según los puntos filtrados; al pulsar navega al detalle */}
          {puntos.map((p, i) => (
            <button
              key={p.idPunto}
              onClick={() => navigate(`/map/${p.idPunto}`)}
              title={p.direccion}
              aria-label={`Ver ${p.direccion}`}
              style={{
                position: 'absolute', ...PIN_SLOTS[i % PIN_SLOTS.length],
                background: 'none', border: 'none', cursor: 'pointer', padding: 0,
              }}
            >
              <Pin color="var(--primary-color)" />
            </button>
          ))}
        </div>

        {/* FEEDBACK DE ESTADO Y CONTADOR DE RESULTADOS (Rúbrica: Usabilidad/Accesibilidad y confirmación de filtro) */}
        <p role="status" className="search-status">
          {loading && 'Cargando puntos limpios...'}
          {!loading && !error && `${puntos.length} ${puntos.length === 1 ? 'punto limpio' : 'puntos limpios'} encontrados`}
        </p>

        {/* FEEDBACK DE ERROR DE CONEXIÓN CON RECUPERACIÓN (Rúbrica: Errores y prevención/recuperación) */}
        {error && (
          <div role="alert" className="feedback-banner">
            <p style={{ margin: '0 0 10px' }}>⚠️ {error.message}</p>
            <button type="button" className="wf-btn-white" onClick={() => setReloadKey((k) => k + 1)}>
              Reintentar
            </button>
          </div>
        )}

        {/* ESTADO VACÍO / SIN RESULTADOS (Rúbrica: Mensaje cuando no hay coincidencias + acción rápida) */}
        {!loading && !error && puntos.length === 0 && (
          <div className="empty-state">
            <p>No hay puntos limpios con estos filtros.</p>
            {hasActiveFilters && (
              <button type="button" className="wf-btn-green" onClick={clearFilters}>Limpiar filtros</button>
            )}
          </div>
        )}

        {/* LISTADO DE RESULTADOS (Tarjetas clicables que llevan a CleanPointDetail) */}
        {puntos.map((p) => (
          <button
            key={p.idPunto}
            type="button"
            className="wf-card wf-card-button"
            onClick={() => navigate(`/map/${p.idPunto}`)}
          >
            <span className="waste-card-main">
              <span className="waste-card-icon" aria-hidden="true">📍</span>
              <span>
                <span className="waste-card-name">{p.direccion}</span>
                <span className="waste-card-desc">{p.horario} · {p.residuos.length} tipos de residuo</span>
              </span>
            </span>
            <span aria-hidden="true">&gt;</span>
          </button>
        ))}
      </div>

      {/* MODAL DE AVISO POR LEJANÍA (Conecta el mapa con la creación de quedadas) */}
      {showModal && (
        <div
          style={{
            position: 'absolute', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex', alignItems: 'flex-end', zIndex: 20,
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            style={{
              width: '100%', backgroundColor: 'var(--surface-color)',
              borderTop: '1.5px solid var(--border-color)', borderRadius: '20px 20px 0 0', padding: '20px 16px',
            }}
          >
            <div className="feedback-banner">⚠️ El Punto Limpio más cercano está a 14 km</div>
            <h2 style={{ fontSize: '19px', margin: '0 0 6px' }}>¿Organizamos una quedada vecinal?</h2>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: '0 0 16px' }}>
              Reúne residuos con tus vecinos y llévalos en un solo viaje.
            </p>
            <button className="wf-btn-green" onClick={() => navigate('/events/create')}>Crear quedada</button>
            <button className="wf-btn-white" onClick={() => setShowModal(false)}>Ahora no</button>
          </div>
        </div>
      )}

      {/* BARRA DE NAVEGACIÓN INFERIOR */}
      <BottomNav />
    </div>
  );
}