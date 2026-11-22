import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';

const FAQS = [
  {
    q: '¿Cómo funciona el escáner de productos?',
    a: 'Apunta con la cámara al código de barras o al envase y EcoPoint te dirá en qué contenedor depositarlo y cómo prepararlo antes de tirarlo.',
  },
  {
    q: '¿Qué va en cada color de contenedor?',
    a: 'Amarillo: envases y plásticos · Azul: papel y cartón · Verde: vidrio · Marrón: orgánico · Gris: resto · Rojo / Punto Limpio: residuos especiales.',
  },
  {
    q: '¿Qué hago si el Punto Limpio está muy lejos?',
    a: 'Puedes crear o unirte a una quedada vecinal desde el mapa o la pestaña Comunidad para compartir trayecto con vecinos de tu zona.',
  },
  {
    q: '¿Cómo activo el modo oscuro o cambio el tamaño de texto?',
    a: 'Desde la pestaña Perfil encontrarás los ajustes rápidos de accesibilidad, notificaciones y modo oscuro.',
  },
];

export default function Help() {
  const navigate = useNavigate();
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="mobile-view">
      <div className="mobile-body">
        <header className="header-back">
          <button className="back-arrow" onClick={() => navigate(-1)} aria-label="Atrás">
            &lt;
          </button>
          <h1>Ayuda</h1>
        </header>

        <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: '0 0 16px', lineHeight: 1.5 }}>
          Resuelve tus dudas sobre cómo reciclar correctamente o cómo organizar quedadas en tu barrio.
        </p>

        {FAQS.map((item, idx) => (
          <div
            key={item.q}
            style={{
              backgroundColor: 'var(--surface-color)',
              border: '1px solid var(--border-color)',
              borderRadius: '14px',
              padding: '14px',
              marginBottom: '10px',
            }}
          >
            <div
              onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '10px',
                fontWeight: 600,
                fontSize: '15px',
                cursor: 'pointer',
              }}
            >
              <span>{item.q}</span>
              <span style={{ color: 'var(--primary-color)', fontWeight: 700 }}>
                {openIdx === idx ? '−' : '+'}
              </span>
            </div>

            {openIdx === idx && (
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: '10px 0 0', lineHeight: 1.5 }}>
                {item.a}
              </p>
            )}
          </div>
        ))}

        <div style={{ marginTop: '20px' }}>
          <button className="wf-btn-green" onClick={() => navigate('/search')}>
            Ir a ¿Dónde lo tiro?
          </button>
          <button className="wf-btn-white" onClick={() => navigate('/home')}>
            Volver al inicio
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}