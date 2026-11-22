// Importación de hooks de React para gestionar el estado local del formulario
import { useState } from 'react';
// Importación de componentes y hooks de React Router para la navegación entre páginas
import { Link, useNavigate } from 'react-router-dom';
// Importación de la función de autenticación desde la capa de servicios (API)
import { loginUser } from '../services/authService';

// Componente funcional 'Login' para la gestión de inicio de sesión de usuarios
export default function Login() {
  // Hook para redirigir programáticamente al usuario tras una autenticación exitosa
  const navigate = useNavigate();

  // Estados locales para el control de los campos del formulario (Controlled Components)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // Estado para desplegar mensajes de retroalimentación al usuario (éxito o error)
  const [feedback, setFeedback] = useState('');

  // Función asíncrona que procesa el envío del formulario de inicio de sesión
  const handleLogin = async (e) => {
    // Previene la recarga automática de la página por defecto del formulario HTML
    e.preventDefault();

    // Validación básica del lado del cliente para comprobar el formato del correo
    if (!email.includes('@')) {
      setFeedback('⚠️ Formato de correo incorrecto (debe contener "@").');
      return;
    }

    try {
      // Llamada asíncrona al servicio de autenticación enviando credenciales limpias
      const user = await loginUser({ correo: email.trim(), contrasena: password });
      
      // Notificación de éxito al usuario si la autenticación fue correcta
      setFeedback(`✅ ¡Bienvenido a EcoPoint, ${user.nombre}! Sesión iniciada correctamente.`);
      
      // Redirección del usuario a la pantalla principal de la aplicación (/home)
      navigate('/home');
    } catch (err) {
      // Captura y despliegue del mensaje de error retornado por la capa de servicio
      setFeedback(`⚠️ ${err.message}`);
    }
  };

  return (
    // Contenedor visual principal agrupado bajo la clase global de maquetación
    <div className="content-container">
      {/* Tarjeta contenedora de la interfaz de login */}
      <div className="card">
        {/* Identificador visual de la marca */}
        <div style={{ fontSize: '2.5rem', color: 'var(--primary-color)' }}>♻️</div>
        <h2>Iniciar Sesión</h2>

        {/* Renderizado condicional: muestra la alerta visual solo si existe un mensaje de feedback */}
        {feedback && <div role="alert" className="feedback-banner">{feedback}</div>}

        {/* Formulario de entrada de datos vinculado al evento onSubmit */}
        <form onSubmit={handleLogin} style={{ textAlign: 'left' }}>
          
          {/* Campo: Correo electrónico */}
          <label htmlFor="login-email">Correo electrónico:</label>
          <input
            id="login-email"
            type="email"
            required
            placeholder="nombre@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <br /><br />

          {/* Campo: Contraseña */}
          <label htmlFor="login-pass">Contraseña:</label>
          <input
            id="login-pass"
            type="password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <br /><br />

          {/* Botón de envío del formulario */}
          <button type="submit" className="btn btn-primary">Entrar</button>
        </form>

        {/* Enlace de navegación SPA hacia la pantalla de registro de usuario */}
        <p style={{ fontSize: '0.9rem', marginTop: '20px' }}>
          ¿No tienes cuenta? <Link to="/register" style={{ color: 'var(--primary-color)', fontWeight: 'bold' }}>Regístrate</Link>
        </p>
      </div>
    </div>
  );
}