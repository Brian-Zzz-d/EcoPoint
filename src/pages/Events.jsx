import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { getUserId } from '../services/authService';
import { formatEventDate, getEventos, getInscripciones } from '../services/eventosService';

const FILTERS = ['Todos', 'Esta semana'];

// ¿La fecha cae en los próximos 7 días?
function isThisWeek(fecha) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  const d = new Date(`${fecha}T00:00`);
  return d >= start && d < end;
}

export default function Events() {
  const navigate = useNavigate();
  const userId = getUserId();
  const [tab, setTab] = useState('Eventos');
  const [filter, setFilter] = useState('Todos');
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState(null);

  // Carga eventos e inscripciones desde el backend
  useEffect(() => {
    let ignore = false;
    Promise.all([getEventos(), getInscripciones()])
      .then(([eventos, inscripciones]) => {
        if (!ignore) setData({ key: reloadKey, eventos, inscripciones, error: null });
      })
      .catch((error) => {
        if (!ignore) setData({ key: reloadKey, eventos: [], inscripciones: [], error });
      });
    return () => { ignore = true; };
  }, [reloadKey]);

  const loading = data?.key !== reloadKey;
  const error = loading ? null : data.error;
  const eventos = loading ? [] : data.eventos;
  const inscripciones = loading ? [] : data.inscripciones;

  // "Mis grupos": eventos que organizo o a los que estoy apuntado
  const isMine = (ev) =>
    ev.organizador?.idUsuario === userId ||
    inscripciones.some((i) => i.evento.id === ev.id && i.usuario.idUsuario === userId);
  const countOf = (ev) => inscripciones.filter((i) => i.evento.id === ev.id).length;

  const visible = [...eventos]
    .sort((a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`))
    .filter((ev) => (tab === 'Mis grupos' ? isMine(ev) : true))
    .filter((ev) => (filter === 'Esta semana' ? isThisWeek(ev.fecha) : true));

  return (
    <div className="mobile-view">
      <div className="mobile-body">
        <header className="header-main">
          <h1>Comunidad</h1>
        </header>

        {/* Pestañas Eventos / Mis grupos */}
        <div
          role="tablist"
          style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr', backgroundColor: 'var(--surface-color)',
            border: '1.5px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden', marginBottom: '14px',
          }}
        >
          {['Eventos', 'Mis grupos'].map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              style={{
                padding: '9px', border: 'none', fontWeight: 600, fontSize: '14px', cursor: 'pointer',
                backgroundColor: tab === t ? 'var(--primary-color)' : 'transparent',
                color: tab === t ? '#FFFFFF' : 'var(--text-color)',
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Filtros */}
        <div className="chips-row">
          {FILTERS.map((chip) => (
            <button
              key={chip}
              type="button"
              aria-pressed={filter === chip}
              className={`chip ${filter === chip ? 'active' : ''}`}
              onClick={() => setFilter(chip)}
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Filtro activo */}
        {filter !== 'Todos' && (
          <div className="active-filters">
            <span className="active-filters-label">Filtros activos:</span>
            <button type="button" className="filter-tag" onClick={() => setFilter('Todos')} aria-label={`Quitar filtro: ${filter}`}>
              {filter} <span aria-hidden="true">✕</span>
            </button>
          </div>
        )}

        {/* Estado y contador */}
        <p role="status" className="search-status">
          {loading && 'Cargando eventos...'}
          {!loading && !error && `${visible.length} ${visible.length === 1 ? 'evento' : 'eventos'}`}
        </p>

        {error && (
          <div role="alert" className="feedback-banner">
            <p style={{ margin: '0 0 10px' }}>⚠️ {error.message}</p>
            <button type="button" className="wf-btn-white" onClick={() => setReloadKey((k) => k + 1)}>
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && tab === 'Mis grupos' && !userId && (
          <p className="feedback-banner">
            Inicia sesión para ver tus eventos. <Link to="/login">Ir al login</Link>
          </p>
        )}

        {!loading && !error && visible.length === 0 && (
          <div className="empty-state">
            <p>No hay eventos con estos filtros.</p>
            {filter !== 'Todos' && (
              <button type="button" className="wf-btn-white" onClick={() => setFilter('Todos')}>
                Quitar filtros
              </button>
            )}
            <button type="button" className="wf-btn-green" onClick={() => navigate('/events/create')}>
              Crear una quedada
            </button>
          </div>
        )}

        {/* Lista de eventos */}
        {visible.map((ev) => (
          <button
            key={ev.id}
            type="button"
            className="wf-card wf-card-button"
            onClick={() => navigate(`/events/${ev.id}`)}
          >
            <span className="waste-card-main">
              <span className="waste-card-icon" aria-hidden="true">📅</span>
              <span>
                <span className="waste-card-name">{ev.titulo}</span>
                <span className="waste-card-desc">{formatEventDate(ev)} · {countOf(ev)} apuntados</span>
              </span>
            </span>
            <span aria-hidden="true">&gt;</span>
          </button>
        ))}

        {/* Botón flotante + para crear nueva quedada */}
        <button
          onClick={() => navigate('/events/create')}
          aria-label="Nueva quedada"
          style={{
            position: 'absolute', bottom: '78px', right: '18px', width: '48px', height: '48px',
            borderRadius: '50%', backgroundColor: 'var(--primary-color)', color: '#FFFFFF', border: 'none',
            fontSize: '26px', lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 10px rgba(0, 0, 0, 0.2)', cursor: 'pointer',
          }}
        >
          +
        </button>
      </div>

      <BottomNav />
    </div>
  );
}