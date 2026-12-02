import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { getProfile, getUser, getUserId, logout, updateProfile } from '../services/authService';
import { getScansByUser } from '../services/escaneoService';
import { getInscripcionesUsuario } from '../services/eventosService';

const ROW = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  width: '100%',
  padding: '14px 0',
  borderTop: 'none',
  borderLeft: 'none',
  borderRight: 'none',
  borderBottom: '1px solid var(--border-color)',
  background: 'none',
  color: 'var(--text-color)',
  font: 'inherit',
  textAlign: 'left',
  cursor: 'pointer',
};

export default function Profile({ darkMode, toggleDarkMode }) {
  const navigate = useNavigate();
  const userId = getUserId();

  // Preferencias persistentes en localStorage
  const [notifications, setNotifications] = useState(
    () => localStorage.getItem('ecopoint_notifications') !== 'false'
  );
  const [largeText, setLargeText] = useState(
    () => localStorage.getItem('ecopoint_large_text') === 'true'
  );

  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ nombre: '', cp: '' });
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (!userId) return;
    let ignore = false;
    Promise.all([getProfile(userId), getInscripcionesUsuario(userId), getScansByUser(userId)])
      .then(([profile, inscripciones, escaneos]) => {
        if (ignore) return;
        setData({
          key: reloadKey,
          profile,
          error: null,
          eventos: inscripciones.length,
          escaneos: escaneos.reduce((sum, e) => sum + e.cantidad, 0),
        });
      })
      .catch((error) => { if (!ignore) setData({ key: reloadKey, error }); });
    return () => { ignore = true; };
  }, [userId, reloadKey]);

  if (!userId) {
    return (
      <div className="mobile-view">
        <div className="mobile-body">
          <header className="header-main"><h1>Perfil</h1></header>
          <p className="feedback-banner">
            Inicia sesión para ver tu perfil. <Link to="/login">Ir al login</Link>
          </p>
        </div>
        <BottomNav />
      </div>
    );
  }

  const loading = data?.key !== reloadKey;
  const profile = data?.profile ?? getUser();

  const handleToggleNotifications = () => {
    const next = !notifications;
    setNotifications(next);
    localStorage.setItem('ecopoint_notifications', String(next));
    setMessage({ type: 'ok', text: `Notificaciones ${next ? 'activadas' : 'desactivadas'}.` });
  };

  const handleToggleTextSize = () => {
    const next = !largeText;
    setLargeText(next);
    localStorage.setItem('ecopoint_large_text', String(next));
    document.body.style.fontSize = next ? '18px' : '16px';
    setMessage({ type: 'ok', text: `Tamaño de texto ${next ? 'grande' : 'normal'} guardado.` });
  };

  const startEdit = () => {
    setForm({ nombre: profile.nombre, cp: profile.cp });
    setMessage(null);
    setEditing(true);
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim() || !form.cp.trim()) {
      setMessage({ type: 'error', text: 'El nombre y el código postal son obligatorios.' });
      return;
    }
    try {
      await updateProfile(userId, { nombre: form.nombre.trim(), cp: form.cp.trim() });
      setEditing(false);
      setMessage({ type: 'ok', text: '✅ Perfil actualizado.' });
      setReloadKey((k) => k + 1);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="mobile-view">
      <div className="mobile-body">
        <header className="header-main"><h1>Perfil</h1></header>

        {/* Cabecera de usuario */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
          <div
            aria-hidden="true"
            style={{
              width: '58px', height: '58px', borderRadius: '50%', backgroundColor: 'var(--primary-color)',
              color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: '22px', flexShrink: 0,
            }}
          >
            {profile?.nombre?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 style={{ fontSize: '20px', margin: 0 }}>{profile?.nombre}</h2>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
              {profile?.correo} · CP {profile?.cp}
            </p>
          </div>
        </div>

        {data?.error && !loading && (
          <p role="alert" className="field-error">⚠️ {data.error.message}</p>
        )}

        {/* Estadísticas reales */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
          {[
            [loading ? '…' : data?.eventos ?? '-', 'eventos'],
            [loading ? '…' : data?.escaneos ?? '-', 'residuos escaneados'],
          ].map(([value, label]) => (
            <div
              key={label}
              className="wf-card"
              style={{ flexDirection: 'column', justifyContent: 'center', textAlign: 'center', padding: '14px 10px', margin: 0 }}
            >
              <strong style={{ fontFamily: 'Poppins, sans-serif', fontSize: '24px', color: 'var(--primary-color)', lineHeight: 1.1 }}>
                {value}
              </strong>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{label}</span>
            </div>
          ))}
        </div>

        {message && (
          <p role="alert" className={message.type === 'error' ? 'field-error' : 'search-status'}>
            {message.type === 'error' ? `⚠️ ${message.text}` : message.text}
          </p>
        )}

        {/* Editar perfil */}
        {editing ? (
          <form onSubmit={saveEdit} noValidate style={{ marginBottom: '20px' }}>
            <label htmlFor="pf-nombre" className="form-label">Nombre</label>
            <input
              id="pf-nombre" className="wf-input" value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            />
            <label htmlFor="pf-cp" className="form-label">Código postal</label>
            <input
              id="pf-cp" className="wf-input" value={form.cp}
              onChange={(e) => setForm({ ...form, cp: e.target.value })}
            />
            <button type="submit" className="wf-btn-green">Guardar cambios</button>
            <button type="button" className="wf-btn-white" onClick={() => setEditing(false)}>Cancelar</button>
          </form>
        ) : (
          <button className="wf-btn-white" onClick={startEdit}>Editar perfil</button>
        )}

        {/* Lista de ajustes persistentes */}
        <div
          style={{
            backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)',
            borderRadius: '14px', padding: '0 14px', fontSize: '15px',
          }}
        >
          <button type="button" style={ROW} onClick={() => navigate('/events')}>
            <span>Mis eventos</span><span aria-hidden="true">&gt;</span>
          </button>

          <label style={ROW}>
            <span>Notificaciones</span>
            <input
              type="checkbox" checked={notifications} onChange={handleToggleNotifications}
              style={{ accentColor: 'var(--primary-color)', width: '18px', height: '18px' }}
            />
          </label>

          <label style={ROW}>
            <span>Modo oscuro</span>
            <input
              type="checkbox" checked={darkMode} onChange={toggleDarkMode}
              style={{ accentColor: 'var(--primary-color)', width: '18px', height: '18px' }}
            />
          </label>

          <button type="button" style={ROW} onClick={handleToggleTextSize}>
            <span>Tamaño de texto</span>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--primary-color)' }}>
              {largeText ? 'Grande' : 'Normal'} &gt;
            </span>
          </button>

          <button type="button" style={{ ...ROW, borderBottom: 'none' }} onClick={() => navigate('/help')}>
            <span>Ayuda</span><span aria-hidden="true">&gt;</span>
          </button>
        </div>

        <button className="wf-btn-white" style={{ marginTop: '20px' }} onClick={handleLogout}>
          Cerrar sesión
        </button>
      </div>

      <BottomNav />
    </div>
  );
}