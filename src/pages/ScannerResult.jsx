import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { getUserId } from '../services/authService';
import { getScansByUser, registerScan } from '../services/escaneoService';

const TIPS = {
  Envases: ['Vacíalo del todo', 'Aplástalo y ponle el tapón', 'No hace falta lavarlo'],
  Papel: ['Pliega las cajas', 'Quita plásticos y cintas', 'No metas papel sucio o graso'],
  Vidrio: ['Vacíalo y quita la tapa', 'No metas cristales rotos ni cerámica', 'No hace falta lavarlo'],
  Orgánico: ['Usa bolsas compostables', 'Sin líquidos ni aceites', 'Nada de plásticos'],
  Especiales: ['No lo tires a ningún contenedor', 'Llévalo a un punto limpio', 'Guárdalo cerrado hasta entonces'],
  Resto: ['Mételo en una bolsa cerrada', 'Solo lo que no se puede reciclar'],
};

export default function ScannerResult() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const item = state?.item;
  const userId = getUserId();

  const [cantidad, setCantidad] = useState('1');
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [history, setHistory] = useState(null);

  // Carga el historial de escaneos del usuario desde el backend
  useEffect(() => {
    if (!userId) return;
    let ignore = false;
    getScansByUser(userId)
      .then((scans) => { if (!ignore) setHistory({ key: reloadKey, scans, error: null }); })
      .catch((error) => { if (!ignore) setHistory({ key: reloadKey, scans: [], error }); });
    return () => { ignore = true; };
  }, [userId, reloadKey]);

  const historyLoading = Boolean(userId) && history?.key !== reloadKey;
  const scans = historyLoading || !history
    ? []
    : [...history.scans].sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))).slice(0, 5);

  const handleSave = async () => {
    const qty = Number(cantidad);
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      setMessage({ type: 'error', text: 'La cantidad debe ser un número entero entre 1 y 99.' });
      return;
    }
    setSaving(true);
    try {
      await registerScan({ idUsuario: userId, idResiduo: item.id, cantidad: qty });
      setMessage({ type: 'ok', text: '✅ Escaneo registrado en tu historial.' });
      setReloadKey((k) => k + 1);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  // Si se entra directamente a /scan-result sin haber escaneado nada
  if (!item) {
    return (
      <div className="mobile-view">
        <div className="mobile-body">
          <header className="header-back">
            <button className="back-arrow" onClick={() => navigate('/scanner')} aria-label="Atrás">&lt;</button>
            <h1>Resultado</h1>
          </header>
          <div className="empty-state">
            <p>No hay ningún producto escaneado.</p>
            <button className="wf-btn-green" onClick={() => navigate('/scanner')}>Ir al escáner</button>
          </div>
        </div>
        <BottomNav />
      </div>
    );
  }

  const tips = TIPS[item.category] ?? TIPS.Resto;

  return (
    <div className="mobile-view">
      <div className="mobile-body">
        <header className="header-back">
          <button className="back-arrow" onClick={() => navigate('/scanner')} aria-label="Atrás">&lt;</button>
          <h1>Resultado</h1>
        </header>

        <div className="wf-card">
          <img
            src={item.image}
            alt={`Contenedor ${item.bin} para ${item.name}`}
            width="52"
            height="52"
            style={{ borderRadius: '12px', flexShrink: 0 }}
          />
          <div>
            <h3 style={{ fontSize: '16px', margin: 0 }}>{item.name}</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '2px 0 0' }}>{item.category}</p>
          </div>
        </div>

        <div
          style={{
            display: 'flex', alignItems: 'center', gap: '14px', backgroundColor: 'var(--surface-color)',
            border: `2px solid ${item.binColor}`, borderRadius: '14px', padding: '14px', marginBottom: '18px',
          }}
        >
          <div
            style={{
              width: '44px', height: '54px', backgroundColor: item.binColor, borderRadius: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: item.textColor, fontWeight: 700, fontSize: '18px', flexShrink: 0,
            }}
            aria-hidden="true"
          >
            ♻
          </div>
          <div>
            <h2 style={{ fontSize: '18px', margin: 0 }}>
              {item.bin === 'Punto Limpio' ? 'PUNTO LIMPIO' : `Contenedor ${item.bin.toUpperCase()}`}
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: '2px 0 0' }}>{item.desc}</p>
          </div>
        </div>

        <h3 style={{ fontSize: '16px', marginBottom: '8px' }}>Cómo hacerlo bien</h3>
        <ol style={{ paddingLeft: '20px', fontSize: '15px', lineHeight: 1.7, margin: '0 0 18px' }}>
          {tips.map((t) => <li key={t}>{t}</li>)}
        </ol>

        {userId ? (
          <>
            <label htmlFor="scan-qty" className="form-label">Cantidad</label>
            <input
              id="scan-qty" type="number" min="1" max="99" className="wf-input"
              value={cantidad} onChange={(e) => setCantidad(e.target.value)}
            />
            <button className="wf-btn-green" onClick={handleSave} disabled={saving}>
              {saving ? 'Guardando...' : 'Registrar escaneo'}
            </button>
          </>
        ) : (
          <p className="feedback-banner">Inicia sesión para guardar tus escaneos. <Link to="/login">Ir al login</Link></p>
        )}

        {message && (
          <p role="alert" className={message.type === 'error' ? 'field-error' : 'search-status'}>
            {message.type === 'error' ? `⚠️ ${message.text}` : message.text}
          </p>
        )}

        <button className="wf-btn-white" onClick={() => navigate('/scanner')}>Escanear otro producto</button>
        <button className="wf-btn-white" onClick={() => navigate('/map')}>Ver puntos limpios</button>

        {userId && (
          <>
            <h3 style={{ fontSize: '16px', margin: '18px 0 8px' }}>Mi historial</h3>
            {historyLoading && <p className="search-status">Cargando historial...</p>}
            {history?.error && !historyLoading && (
              <p role="alert" className="field-error">⚠️ No se ha podido cargar el historial.</p>
            )}
            {!historyLoading && !history?.error && scans.length === 0 && (
              <p className="search-status">Todavía no has registrado escaneos.</p>
            )}
            {scans.map((s) => (
              <div key={s.id} className="wf-card" style={{ justifyContent: 'space-between' }}>
                <span>
                  <strong>{s.residuo.nombre}</strong>
                  <span className="waste-card-desc">{new Date(s.fecha).toLocaleString('es-ES')}</span>
                </span>
                <span>x{s.cantidad}</span>
              </div>
            ))}
          </>
        )}
      </div>
      <BottomNav />
    </div>
  );
}