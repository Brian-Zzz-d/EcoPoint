// ============================================================================
// 1. IMPORTACIONES
// ============================================================================
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import WasteCard from '../components/WasteCard';
// 'searchWaste' hace la petición HTTP al Backend y 'validateQuery' valida el texto antes de buscar
import { MAX_QUERY_LENGTH, WASTE_CATEGORIES, searchWaste, validateQuery } from '../services/wasteService';

// Estado inicial: sin texto buscado y con todas las categorías activas
const DEFAULT_FILTERS = { query: '', category: 'Todos' };

// Traduce errores técnicos de red/HTTP en mensajes claros para el usuario
function getErrorMessage(err) {
  if (err.status === 0) return 'No hay conexión con el servidor. Comprueba tu conexión e inténtalo de nuevo.';
  if (err.status === 401) return 'Necesitas iniciar sesión para hacer esta búsqueda.';
  return err.message || 'No se ha podido completar la búsqueda.';
}

export default function WasteSearch() {
  const navigate = useNavigate();

  // ==========================================================================
  // 2. SEPARACIÓN DE ESTADOS ('draft' vs 'filters')
  // ==========================================================================
   // 'draft' (Borrador): guarda lo que tecleas en el input en tiempo real sin lanzar peticiones
  const [draft, setDraft] = useState('');

  // 'fieldError': guarda el texto de error si 'draft' falla la validación al pulsar Buscar
  const [fieldError, setFieldError] = useState('');

  // 'filters' (Filtros Oficiales): es el disparador real de la búsqueda en el Backend
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  // 'response': almacena los resultados devueltos por el Backend tras buscar con 'filters'
  const [response, setResponse] = useState(null);

  // ==========================================================================
  // 3. MOTOR DE BÚSQUEDA REAL (useEffect + searchWaste)
  // ==========================================================================
  // React vigila [filters]. En cuanto 'filters' cambia (al pulsar Buscar o elegir categoría),
  // este bloque se ejecuta automáticamente y llama al Backend.
  useEffect(() => {
    let ignore = false;

    searchWaste(filters)
      .then((items) => {
        if (!ignore) setResponse({ filters, items, error: null });
      })
      .catch((error) => {
        if (!ignore) setResponse({ filters, items: [], error });
      });

    return () => { ignore = true; };
  }, [filters]);

  // Variables derivadas para mostrar "Buscando...", los resultados o los errores
  const loading = response?.filters !== filters;
  const error = loading ? null : response.error;
  const items = loading ? [] : response.items;
  const hasActiveFilters = Boolean(filters.query) || filters.category !== 'Todos';

  // ==========================================================================
  // 4. PUENTE DEL BOTÓN "BUSCAR" (handleSubmit)
  // ==========================================================================
  // Valida el borrador ('draft') y lo pasa al estado oficial ('filters') para despertar al useEffect
  const handleSubmit = (e) => {
    e.preventDefault();

    const message = validateQuery(draft);
    setFieldError(message);

    if (message) return;

    setFilters((prev) => ({ ...prev, query: draft.trim() }));
  };

  // Al pulsar una categoría, actualiza 'filters.category' directamente
  const selectCategory = (category) => setFilters((prev) => ({ ...prev, category }));

  // Borra solo el texto del borrador y del filtro oficial manteniendo la categoría seleccionada
  const removeQuery = () => {
    setDraft('');
    setFieldError('');
    setFilters((prev) => (prev.query ? { ...prev, query: '' } : prev));
  };

  // Limpia todo y vuelve al estado inicial
  const clearAll = () => {
    setDraft('');
    setFieldError('');
    setFilters(DEFAULT_FILTERS);
  };

  // Fuerza al useEffect a repetir la petición si falló
  const retry = () => setFilters((prev) => ({ ...prev }));

  // Navega a la pantalla de resultado pasando el residuo elegido
  const openItem = (item) => navigate('/scan-result', { state: { item } });

  // ==========================================================================
  // 5. INTERFAZ VISUAL (JSX)
  // ==========================================================================
  return (
    <div className="mobile-view">
      <div className="mobile-body">
        <header className="header-back">
          <button className="back-arrow" onClick={() => navigate(-1)} aria-label="Atrás">
            &lt;
          </button>
          <h1>¿Dónde lo tiro?</h1>
        </header>

        {/* Formulario que conecta el botón submit con 'handleSubmit' */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="wf-search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              aria-label="Buscar residuo"
              placeholder="Pilas, cartón, aceite..."
              maxLength={MAX_QUERY_LENGTH}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-invalid={Boolean(fieldError)}
              aria-describedby={fieldError ? 'query-error' : undefined}
            />
            {draft && (
              <button
                type="button"
                className="link-button"
                onClick={removeQuery}
                aria-label="Borrar texto de búsqueda"
              >
                ✕
              </button>
            )}
          </div>

          {fieldError && (
            <p id="query-error" role="alert" className="field-error">⚠️ {fieldError}</p>
          )}

          <button type="submit" className="wf-btn-green">Buscar</button>
        </form>

        {/* Botones de filtro por categoría */}
        <div className="chips-row">
          {WASTE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip ${filters.category === cat ? 'active' : ''}`}
              aria-pressed={filters.category === cat}
              onClick={() => selectCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Etiquetas de filtros activos */}
        {hasActiveFilters && (
          <div className="active-filters">
            <span className="active-filters-label">Filtros activos:</span>
            {filters.query && (
              <button
                type="button"
                className="filter-tag"
                onClick={removeQuery}
                aria-label={`Quitar filtro de texto: ${filters.query}`}
              >
                Texto: “{filters.query}” <span aria-hidden="true">✕</span>
              </button>
            )}
            {filters.category !== 'Todos' && (
              <button
                type="button"
                className="filter-tag"
                onClick={() => selectCategory('Todos')}
                aria-label={`Quitar filtro de categoría: ${filters.category}`}
              >
                Categoría: {filters.category} <span aria-hidden="true">✕</span>
              </button>
            )}
            <button type="button" className="link-button" onClick={clearAll}>Limpiar todo</button>
          </div>
        )}

        {/* Contador de resultados y estado de carga */}
        <p role="status" className="search-status">
          {loading && 'Buscando...'}
          {!loading && !error && `${items.length} ${items.length === 1 ? 'resultado' : 'resultados'}`}
        </p>

        {/* Mensaje de error de red o sesión */}
        {error && (
          <div role="alert" className="feedback-banner">
            <p style={{ margin: '0 0 10px' }}>⚠️ {getErrorMessage(error)}</p>
            {error.status === 401 && (
              <p style={{ margin: '0 0 10px' }}><Link to="/login">Ir a iniciar sesión</Link></p>
            )}
            <button type="button" className="wf-btn-white" onClick={retry}>Reintentar</button>
          </div>
        )}

        {/* Estado sin resultados */}
        {!loading && !error && items.length === 0 && (
          <div className="empty-state">
            <p>No hemos encontrado resultados con estos filtros.</p>
            <p>Prueba con otra palabra o quita algún filtro.</p>
            {hasActiveFilters && (
              <button type="button" className="wf-btn-green" onClick={clearAll}>Limpiar filtros</button>
            )}
            <button type="button" className="wf-btn-white" onClick={() => navigate('/special-waste')}>
              Consultar residuos especiales
            </button>
          </div>
        )}

        {/* Tarjetas con los resultados devueltos por searchWaste */}
        {items.map((item) => (
          <WasteCard key={item.id} item={item} onSelect={openItem} />
        ))}
      </div>

      <BottomNav />
    </div>
  );
}