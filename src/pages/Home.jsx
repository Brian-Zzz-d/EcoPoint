import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { getUser } from '../services/authService';
import { formatEventDate, getEventos, getInscripciones } from '../services/eventosService';

// Accesos rápidos de la cuadrícula
const SHORTCUTS = [
  {
    label: 'Buscar residuo', to: '/search', color: 'var(--primary-color)',
    icon: (<><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></>),
  },
  {
    label: 'Puntos limpios', to: '/map', color: 'var(--primary-color)',
    icon: (<><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2.5" /></>),
  },
  {
    label: 'Residuos especiales', to: '/special-waste', color: 'var(--warning-color)',
    icon: (<><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></>),
  },
  {
    label: 'Eventos vecinales', to: '/events', color: 'var(--secondary-color)',
    icon: (<><circle cx="9" cy="8" r="3.5" /><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6" /><circle cx="17" cy="9" r="2.5" /><path d="M17 14c2.8 0 5 1.8 5 4.5" /></>),
  },
];

export default function Home() {
  const navigate = useNavigate();
  const user = getUser();
  const [data, setData] = useState(null);

  // Próximos eventos desde el backend
  useEffect(() => {
    let ignore = false;
    Promise.all([getEventos(), getInscripciones()])
      .then(([eventos, inscripciones]) => { if (!ignore) setData({ eventos, inscripciones, error: null }); })
      .catch((error) => { if (!ignore) setData({ eventos: [], inscripciones: [], error }); });
    return () => { ignore = true; };
  }, []);

  const loading = data === null;
  const today = new Date().toLocaleDateString('sv-SE');
  const upcoming = loading
    ? []
    : [...data.eventos]
        .filter((ev) => ev.fecha >= today)
        .sort((a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`))
        .slice(0, 2);
  const countOf = (ev) => data.inscripciones.filter((i) => i.evento.id === ev.id).length;

  return (
    <div className="mobile-view">
      <div className="mobile-body">
        <header className="header-main">
          <h1>Hola, {user?.nombre ?? 'vecino'}</h1>
          <button
            onClick={() => navigate('/profile')}
            aria-label="Ir al perfil"
            style={{
              width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--surface-color)',
              border: '1.5px solid var(--border-color)', color: 'var(--primary-color)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
            </svg>
          </button>
        </header>

        {/* Buscador rápido: lleva a la pantalla de búsqueda */}
        <button
          type="button"
          className="wf-search"
          onClick={() => navigate('/search')}
          aria-label="Ir a ¿Dónde lo tiro?"
          style={{ width: '100%', cursor: 'pointer', textAlign: 'left' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <span style={{ color: 'var(--text-muted)', fontSize: '15px' }}>¿Dónde lo tiro?</span>
        </button>

        {/* Botón principal de escáner */}
        <button className="wf-btn-green" onClick={() => navigate('/scanner')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M4 7h3l2-2h6l2 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          Escanear producto
        </button>

        {/* Cuadrícula de accesos rápidos */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', margin: '16px 0 22px' }}>
          {SHORTCUTS.map((s) => (
            <button
              key={s.to}
              className="wf-card"
              onClick={() => navigate(s.to)}
              style={{
                flexDirection: 'column', justifyContent: 'center', padding: '16px 10px',
                margin: 0, cursor: 'pointer', textAlign: 'center',
              }}
            >
              <span style={{ color: s.color }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  {s.icon}
                </svg>
              </span>
              <span style={{ fontSize: '14px', fontWeight: 600 }}>{s.label}</span>
            </button>
          ))}
        </div>

        {/* Próximos eventos */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <h2 style={{ fontSize: '18px', margin: 0 }}>Próximos eventos</h2>
          <button type="button" className="link-button" onClick={() => navigate('/events')}>Ver todos</button>
        </div>

        {loading && <p role="status" className="search-status">Cargando eventos...</p>}

        {data?.error && (
          <p role="alert" className="field-error">⚠️ No se han podido cargar los eventos.</p>
        )}

        {!loading && !data.error && upcoming.length === 0 && (
          <p className="search-status">No hay eventos próximos.</p>
        )}

        {upcoming.map((ev) => (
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
      </div>

      <BottomNav />
    </div>
  );
}