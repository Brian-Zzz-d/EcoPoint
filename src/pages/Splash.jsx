// Importación de hooks de React para manejar el efecto de carga inicial
import { useEffect } from 'react';
// Importación del hook de navegación de React Router para redirigir al login
import { useNavigate } from 'react-router-dom';

// Componente funcional 'Splash' que muestra la pantalla de carga inicial
export default function Splash() {
  const navigate = useNavigate();

  // Simula la carga del sistema durante 2.5 segundos y redirige a '/login'
  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/login');
    }, 2500);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="content-container">
      <div className="card" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        {/* Identificador visual / Logotipo animado */}
        <div style={{ fontSize: '4rem', color: 'var(--primary-color)', marginBottom: '10px' }}>
          ♻️
        </div>
        <h1 style={{ fontSize: '2.2rem', margin: '0 0 5px 0' }}>EcoPoint</h1>
        <p style={{ color: 'gray', fontSize: '0.95rem', marginBottom: '2.5rem' }}>
          Recicla bien, recicla juntos
        </p>

        {/* Barra de progreso con animación CSS */}
        <div style={{
          width: '80%',
          height: '8px',
          backgroundColor: 'var(--disabled-color)',
          borderRadius: '10px',
          margin: '0 auto',
          overflow: 'hidden'
        }}>
          <div style={{
            width: '100%',
            height: '100%',
            backgroundColor: 'var(--primary-color)',
            borderRadius: '10px',
            animation: 'splashLoading 2.5s ease-in-out'
          }}></div>
        </div>
        <p style={{ fontSize: '0.8rem', color: 'gray', marginTop: '12px' }}>Cargando...</p>
      </div>
    </div>
  );
}