import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { getUserId } from '../services/authService';
import {
  cancelarInscripcion,
  formatEventDate,
  getEvento,
  getInscripcionesEvento,
  inscribir,
} from '../services/eventosService';

export default function EventDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const userId = getUserId();
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  // Carga el evento y sus inscritos
  useEffect(() => {
    let ignore = false;
    Promise.all([getEvento(id), getInscripcionesEvento(id)])
      .then(([evento, inscripciones]) => {
        if (!ignore) setData({ key: reloadKey, evento, inscripciones, error: null });
      })
      .catch((error) => { if (!ignore) setData({ key: reloadKey, error }); });
    return () => { ignore = true; };
  }, [id, reloadKey]);

  const loading = data?.key !== reloadKey;
  const error = loading ? null : data.error;
  const evento = loading || error ? null : data.evento;
  const inscripciones = evento ? data.inscripciones : [];
  const joined = inscripciones.some((i) => i.usuario.idUsuario === userId);

  // Ejecuta una acción (apuntarse / cancelar) y recarga los datos
  const act = async (fn, okText) => {
    setBusy(true);
    setMessage(null);
    try {
      await fn();
      setMessage({ type: 'ok', text: okText });
      setReloadKey((k) => k + 1);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mobile-view">
      <div className="mobile-body">
        <header className="header-back">
          <button className="back-arrow" onClick={() => navigate(-1)} aria-label="Atrás">&lt;</button>
          <h1>Detalle</h1>
        </header>

        {loading && <p role="status" className="search-status">Cargando...</p>}

        {error && (
          <div role="alert" className="feedback-banner">
            <p style={{ margin: '0 0 10px' }}>
              ⚠️ {error.status === 404 ? 'Este evento no existe.' : error.message}
            </p>
            <button type="button" className="wf-btn-white" onClick={() => navigate('/events')}>
              Volver a eventos
            </button>
          </div>
        )}

        {evento && (
          <>
            <h2 style={{ fontSize: '20px', margin: '0 0 8px' }}>{evento.titulo}</h2>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: '0 0 18px', lineHeight: 1.6 }}>
              {formatEventDate(evento)}<br />
              Punto de encuentro: {evento.puntoEncuentro}<br />
              {evento.puntoLimpio && <>Destino: <strong>{evento.puntoLimpio.direccion}</strong><br /></>}
              Organiza: {evento.organizador?.nombre}
            </p>

            <h3 style={{ fontSize: '16px', marginBottom: '10px' }}>Apuntados ({inscripciones.length})</h3>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '26px', flexWrap: 'wrap' }}>
              {inscripciones.length === 0 && (
                <span className="search-status">Todavía no hay nadie apuntado.</span>
              )}
              {inscripciones.map((i, idx) => {
                const me = i.usuario.idUsuario === userId;
                return (
                  <div
                    key={i.usuario.idUsuario}
                    title={i.usuario.nombre}
                    style={{
                      width: '32px', height: '32px', borderRadius: '50%',
                      backgroundColor: me ? 'var(--primary-color)' : 'var(--accent-color)',
                      color: me ? '#FFFFFF' : '#1F2A24', border: '2px solid var(--surface-color)',
                      marginLeft: idx === 0 ? 0 : '-8px', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontSize: '12px', fontWeight: 600,
                    }}
                  >
                    {me ? 'Tú' : i.usuario.nombre[0].toUpperCase()}
                  </div>
                );
              })}
            </div>

            {message && (
              <p role="alert" className={message.type === 'error' ? 'field-error' : 'search-status'}>
                {message.type === 'error' ? `⚠️ ${message.text}` : message.text}
              </p>
            )}

            {userId ? (
              <>
                <button
                  className="wf-btn-green"
                  disabled={joined || busy}
                  onClick={() => act(() => inscribir(userId, evento.id), '✅ Te has apuntado.')}
                >
                  {joined ? '✓ Ya estás apuntado' : 'Unirme'}
                </button>
                <button
                  className="wf-btn-danger-outline"
                  disabled={!joined || busy}
                  onClick={() => act(() => cancelarInscripcion(userId, evento.id), 'Has cancelado tu asistencia.')}
                >
                  Cancelar asistencia
                </button>
              </>
            ) : (
              <p className="feedback-banner">
                Inicia sesión para apuntarte. <Link to="/login">Ir al login</Link>
              </p>
            )}
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}