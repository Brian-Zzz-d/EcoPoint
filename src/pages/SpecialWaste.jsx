import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';

const SPECIAL_LIST = [
  {
    title: 'Pilas y baterías',
    desc: 'No van a ningún contenedor. Llévalas al punto limpio o a los contenedores de pilas de tiendas.',
    color: 'var(--bin-rojo)',
    showMapBtn: true,
  },
  {
    title: 'Aceite de cocina',
    desc: 'Guárdalo frío en una botella de plástico cerrada y deposítalo en el contenedor naranja o punto limpio.',
    color: 'var(--warning-color)',
    showMapBtn: true,
  },
  {
    title: 'Aparatos electrónicos',
    desc: 'Móviles, cables, cargadores y pequeños electrodomésticos deben entregarse en un punto limpio.',
    color: 'var(--secondary-color)',
    showMapBtn: true,
  },
  {
    title: 'Medicamentos',
    desc: 'Lleva los envases vacíos o caducados al Punto SIGRE de tu farmacia más cercana.',
    color: 'var(--primary-color)',
    showMapBtn: false,
  },
  {
    title: 'Pinturas y químicos',
    desc: 'Nunca los viertas por el desagüe ni a la basura normal; llévalos bien cerrados al punto limpio.',
    color: 'var(--error-color)',
    showMapBtn: true,
  },
  {
    title: 'Bombillas y fluorescentes',
    desc: 'No van al contenedor verde de vidrio. Entrégalos en puntos de recogida o en el punto limpio.',
    color: 'var(--bin-amarillo)',
    showMapBtn: true,
  },
];

export default function SpecialWaste() {
  const navigate = useNavigate();
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="mobile-view">
      <div className="mobile-body">
        <header className="header-back">
          <button className="back-arrow" onClick={() => navigate(-1)} aria-label="Atrás">
            &lt;
          </button>
          <h1>Residuos especiales</h1>
        </header>

        <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: '0 0 14px' }}>
          Pulsa cada categoría para saber dónde llevarla de forma segura.
        </p>

        {SPECIAL_LIST.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={item.title}
              style={{
                backgroundColor: 'var(--surface-color)',
                border: isOpen ? '1.5px solid var(--primary-color)' : '1px solid var(--border-color)',
                borderRadius: '14px',
                padding: '14px',
                marginBottom: '10px',
              }}
            >
              <div
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '15px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      backgroundColor: item.color,
                      flexShrink: 0,
                    }}
                  />
                  <span>{item.title}</span>
                </div>
                <span style={{ color: 'var(--primary-color)', fontWeight: 700 }}>
                  {isOpen ? '▲' : '▼'}
                </span>
              </div>

              {isOpen && (
                <div style={{ marginTop: '10px', fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                  <p style={{ margin: 0 }}>{item.desc}</p>
                  {item.showMapBtn && (
                    <button
                      className="wf-btn-white"
                      style={{ marginTop: '12px' }}
                      onClick={() => navigate('/map')}
                    >
                      Ver puntos limpios
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <BottomNav />
    </div>
  );
}