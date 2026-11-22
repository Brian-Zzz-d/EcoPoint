import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { pickRandomWaste } from '../services/wasteService';

export default function Scanner() {
  const navigate = useNavigate();
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');

  // La cámara es simulada: se elige un residuo real del catálogo
  const handleScan = async () => {
    setScanning(true);
    setError('');
    try {
      const item = await pickRandomWaste();
      navigate('/scan-result', { state: { item } });
    } catch (err) {
      setError(err.message);
      setScanning(false);
    }
  };

  return (
    <div className="mobile-view">
      <div className="mobile-body">
        <header className="header-back">
          <button className="back-arrow" onClick={() => navigate(-1)} aria-label="Atrás">
            &lt;
          </button>
          <h1>Escanear producto</h1>
        </header>

        {/* Visor de cámara */}
        <div
          style={{
            width: '100%',
            height: '330px',
            backgroundColor: 'var(--surface-color)',
            border: '1.5px solid var(--border-color)',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            marginBottom: '12px',
          }}
        >
          {/* Marco de enfoque */}
          <div
            style={{
              width: '68%',
              height: '58%',
              border: '2px dashed var(--primary-color)',
              borderRadius: '16px',
              backgroundColor: 'var(--bg-color)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '12px',
              color: 'var(--primary-color)',
            }}
          >
            <svg
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              style={{ marginBottom: '8px' }}
              aria-hidden="true"
            >
              <path d="M4 7h3l2-2h6l2 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-color)' }}>
              Cámara
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
              (código de barras o envase)
            </span>
          </div>
        </div>

        <p
          style={{
            textAlign: 'center',
            fontSize: '13px',
            color: 'var(--text-muted)',
            margin: '0 0 18px',
          }}
        >
          Centra el producto dentro del recuadro
        </p>

        {/* Mensaje de error si falla el escaneo */}
        {error && <p role="alert" className="field-error">⚠️ {error}</p>}

        {/* Botones de acción */}
        <button className="wf-btn-green" onClick={handleScan} disabled={scanning}>
          {scanning ? 'Escaneando...' : 'Escanear'}
        </button>

        <button className="wf-btn-white" onClick={() => navigate('/search')}>
          Buscar manualmente
        </button>
      </div>

      <BottomNav />
    </div>
  );
}