// Importación del hook useEffect para manejar efectos secundarios y temporizadores
import { useEffect } from 'react';
// Importación del hook de navegación de React Router para redirigir programáticamente
import { useNavigate } from 'react-router-dom';

// Componente funcional 'Success' que muestra la pantalla de confirmación tras registrarse
export default function Success() {
  // Hook para controlar el redireccionamiento entre rutas
  const navigate = useNavigate();

  // Hook useEffect: programa una redirección automática al montar el componente
  useEffect(() => {
    // Configura un temporizador para redirigir al usuario al Login tras 3000ms (3 segundos)
    const timer = setTimeout(() => {
      navigate('/login');
    }, 3000);

    // Función de limpieza (Cleanup): cancela el temporizador si el usuario abandona la vista antes de tiempo
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    // Contenedor principal estilizado para centrar el mensaje visual
    <div className="content-container">
      {/* Tarjeta contenedora con relleno y alineación centrada para los elementos de éxito */}
      <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
        
        {/* Ícono de confirmación gráfica (Checkmark) estilizado mediante un círculo CSS */}
        <div style={{
          width: '75px',
          height: '75px',
          borderRadius: '50%',
          border: '3px solid var(--primary-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.5rem auto',
          fontSize: '2.2rem',
          color: 'var(--primary-color)',
          fontWeight: 'bold'
        }}>
          ✓
        </div>

        {/* Título de confirmación principal */}
        <h2>¡Cuenta creada correctamente!</h2>

        {/* Mensaje descriptivo con instrucciones o valor de la plataforma */}
        <p style={{ color: 'gray', margin: '1rem 0 2rem 0' }}>
          Ya puedes escanear tus residuos y encontrar tu punto limpio más cercano.
        </p>

        {/* Indicador textual de redirección automática */}
        <p style={{ fontSize: '0.9rem', color: 'var(--primary-color)', fontWeight: 'bold' }}>
          Redirigiendo al inicio de sesión...
        </p>
      </div>
    </div>
  );
}