import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { getPuntosConResiduos } from '../services/puntosService';
import { BIN_BY_CATEGORY } from '../services/wasteService';

export default function CleanPointDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState(null);

  useEffect(() => {
    let ignore = false;
    getPuntosConResiduos()
      .then((puntos) => { if (!ignore) setData({ key: reloadKey, puntos, error: null }); })
      .catch((error) => { if (!ignore) setData({ key: reloadKey, puntos: [], error }); });
    return () => { ignore = true; };
  }, [reloadKey]);

  const loading = data?.key !== reloadKey;
  const error = loading ? null : data.error;
  const punto = loading || error ? null : data.puntos.find((p) => String(p.idPunto) === id);

  // Abre la dirección en Google Maps
  const openRoute = () =>
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(punto.direccion)}`,
      '_blank',
      'noopener'
    );

  return (
    <div className="mobile-view">
      <div className="mobile-body">
        <header className="header-back">
          <button className="back-arrow" onClick={() => navigate(-1)} aria-label="Atrás">&lt;</button>
          <h1>Punto Limpio</h1>
        </header>

        {loading && <p role="status" className="search-status">Cargando...</p>}

        {error && (
          <div role="alert" className="feedback-banner">
            <p style={{ margin: '0 0 10px' }}>⚠️ {error.message}</p>
            <button type="button" className="wf-btn-white" onClick={() => setReloadKey((k) => k + 1)}>
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && !punto && (
          <div className="empty-state">
            <p>Este punto limpio no existe.</p>
            <button className="wf-btn-green" onClick={() => navigate('/map')}>Ver todos los puntos</button>
          </div>
        )}

        {punto && (
          <>
            {/* Banner del punto */}
            <div
              style={{
                width: '100%', height: '110px', backgroundColor: 'var(--surface-color)',
                border: '1.5px solid var(--border-color)', borderRadius: '14px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--primary-color)', marginBottom: '14px',
              }}
            >
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z" />
                <circle cx="12" cy="11" r="2.5" />
              </svg>
            </div>

            <h2 style={{ fontSize: '20px', margin: '0 0 6px' }}>{punto.direccion}</h2>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: '0 0 18px' }}>
              Horario: {punto.horario}
            </p>

            <h3 style={{ marginBottom: '10px' }}>Residuos admitidos</h3>
            {punto.residuos.length === 0 && (
              <p className="search-status">Sin residuos asociados todavía.</p>
            )}
            <div className="chips-row" style={{ marginBottom: '26px' }}>
              {punto.residuos.map((r) => (
                <span
                  key={r.idResiduo}
                  className="chip"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'default' }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: '9px', height: '9px', borderRadius: '50%',
                      backgroundColor: (BIN_BY_CATEGORY[r.categoria] ?? BIN_BY_CATEGORY.Resto).binColor,
                    }}
                  />
                  {r.nombre}
                </span>
              ))}
            </div>

            <button className="wf-btn-green" onClick={openRoute}>Cómo llegar</button>
            <button className="wf-btn-white" onClick={() => navigate('/events/create')}>
              Crear quedada vecinal
            </button>
          </>
        )}
      </div>
      <BottomNav />
    </div>
  );
}