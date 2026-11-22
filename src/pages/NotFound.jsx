// Importación del componente Link de React Router para navegación SPA sin recargar la página
import { Link } from 'react-router-dom';

// Componente funcional 'NotFound' que actúa como pantalla de error 404 (Ruta no encontrada)
export default function NotFound() {
  return (
    // Contenedor principal estilizado con alineación de texto centrada
    <div className="content-container" style={{ textAlign: 'center' }}>
      
      {/* Tarjeta contenedora visual que agrupa el mensaje de error */}
      <div className="card">
        
        {/* Título principal que indica el código de estado HTTP / error 404 */}
        <h1>Error 404</h1>
        
        {/* Mensaje descriptivo para informarle al usuario que la URL ingresada no existe */}
        <p>Esta ruta no existe en EcoPoint.</p>
        
        {/* Botón de redirección directa hacia la página de inicio (vía React Router) */}
        <Link to="/" className="btn btn-primary">Volver al Inicio</Link>
        
      </div>
    </div>
  );
}