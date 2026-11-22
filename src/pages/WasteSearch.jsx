import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import WasteCard from '../components/WasteCard';
import { MAX_QUERY_LENGTH, WASTE_CATEGORIES, searchWaste, validateQuery } from '../services/wasteService';

const DEFAULT_FILTERS = { query: '', category: 'Todos' };

function getErrorMessage(err) {
  if (err.status === 0) return 'No hay conexión con el servidor. Comprueba tu conexión e inténtalo de nuevo.';
  if (err.status === 401) return 'Necesitas iniciar sesión para hacer esta búsqueda.';
  return err.message || 'No se ha podido completar la búsqueda.';
}

export default function WasteSearch() {
  const navigate = useNavigate();
  const [draft, setDraft] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [response, setResponse] = useState(null);

  // Pide los datos al backend cada vez que cambian los filtros aplicados
  useEffect(() => {
    let ignore = false;
    searchWaste(filters)
      .then((items) => { if (!ignore) setResponse({ filters, items, error: null }); })
      .catch((error) => { if (!ignore) setResponse({ filters, items: [], error }); });
    return () => { ignore = true; };
  }, [filters]);

  const loading = response?.filters !== filters;
  const error = loading ? null : response.error;
  const items = loading ? [] : response.items;
  const hasActiveFilters = Boolean(filters.query) || filters.category !== 'Todos';

  const handleSubmit = (e) => {
    e.preventDefault();
    const message = validateQuery(draft);
    setFieldError(message);
    if (message) return;
    setFilters((prev) => ({ ...prev, query: draft.trim() }));
  };

  const selectCategory = (category) => setFilters((prev) => ({ ...prev, category }));

  const removeQuery = () => {
    setDraft('');
    setFieldError('');
    setFilters((prev) => (prev.query ? { ...prev, query: '' } : prev));
  };

  const clearAll = () => {
    setDraft('');
    setFieldError('');
    setFilters(DEFAULT_FILTERS);
  };

  const retry = () => setFilters((prev) => ({ ...prev }));

  // Abre el resultado con el residuo elegido
  const openItem = (item) => navigate('/scan-result', { state: { item } });

  return (
    <div className="mobile-view">
      <div className="mobile-body">
        <header className="header-back">
          <button className="back-arrow" onClick={() => navigate(-1)} aria-label="Atrás">
            &lt;
          </button>
          <h1>¿Dónde lo tiro?</h1>
        </header>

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

        {/* Zona viva: los lectores de pantalla anuncian el estado y el número de resultados */}
        <p role="status" className="search-status">
          {loading && 'Buscando...'}
          {!loading && !error && `${items.length} ${items.length === 1 ? 'resultado' : 'resultados'}`}
        </p>

        {error && (
          <div role="alert" className="feedback-banner">
            <p style={{ margin: '0 0 10px' }}>⚠️ {getErrorMessage(error)}</p>
            {error.status === 401 && (
              <p style={{ margin: '0 0 10px' }}><Link to="/login">Ir a iniciar sesión</Link></p>
            )}
            <button type="button" className="wf-btn-white" onClick={retry}>Reintentar</button>
          </div>
        )}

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

        {items.map((item) => (
          <WasteCard key={item.id} item={item} onSelect={openItem} />
        ))}
      </div>

      <BottomNav />
    </div>
  );
}