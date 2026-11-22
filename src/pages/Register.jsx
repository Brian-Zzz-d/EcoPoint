// Importación de hooks de React para manejar el estado local del formulario y del modal
import { useState } from 'react';
// Importación del hook de navegación de React Router para redirigir entre páginas
import { useNavigate } from 'react-router-dom';
// Importación de las funciones del servicio de autenticación para consultar y guardar datos en el backend
import { emailExists, registerUser } from '../services/authService';

// Componente funcional 'Register' para la creación de nuevas cuentas de usuario
export default function Register() {
  // Estados locales para controlar cada campo del formulario (Controlled Components)
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [cp, setCp] = useState('');
  const [pass, setPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [terms, setTerms] = useState(false);

  // Estado para rastrear qué campos interactuó (tocó) el usuario para no mostrar errores prematuros
  const [touched, setTouched] = useState({});
  // Estado para controlar la visibilidad del modal de confirmación de cancelación
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  // Estado para desplegar mensajes de retroalimentación provenientes del servidor o validación
  const [feedback, setFeedback] = useState('');
  
  // Hook de navegación programática
  const navigate = useNavigate();

  // Función que marca un campo como "tocado" cuando pierde el foco (evento onBlur)
  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  // Objeto de validación dinámica en tiempo real: evalúa errores solo si el campo fue tocado
  const errors = {
    nombre: touched.nombre && !nombre.trim() ? 'El nombre es obligatorio.' : '',
    email: touched.email && (!email.trim() || !email.includes('@')) ? 'Introduce un correo válido (debe contener "@").' : '',
    cp: touched.cp && !cp.trim() ? 'El código postal o zona es obligatorio.' : '',
    pass: touched.pass && !pass ? 'La contraseña es obligatoria.'
      : touched.pass && pass.length < 8 ? 'La contraseña debe tener mínimo 8 caracteres.' : '',
    confirmPass: touched.confirmPass && confirmPass !== pass ? 'Las contraseñas no coinciden.' : '',
    terms: touched.terms && !terms ? 'Debes aceptar los términos de uso.' : ''
  };

  // Función asíncrona que procesa el registro de usuario en el backend
  const handleRegister = async (e) => {
    // Previene la recarga por defecto del navegador al enviar el formulario
    e.preventDefault();

    // Fuerza la marca de todos los campos como "tocados" al intentar enviar el formulario
    setTouched({
      nombre: true,
      email: true,
      cp: true,
      pass: true,
      confirmPass: true,
      terms: true
    });

    // Verificación global de errores del formulario antes de consultar al servidor
    const hasErrors = !nombre.trim() || !email.includes('@') || !cp.trim() || !pass || pass.length < 8 || pass !== confirmPass || !terms;

    // Si existen errores de validación local, se detiene la ejecución
    if (hasErrors) return;

    try {
      // 1) Comprobación en base de datos: comprueba si el correo ya existe
      if (await emailExists(email.trim())) {
        setFeedback('⚠️ Este correo ya está registrado.');
        return;
      }
      
      // 2) Persistencia: registra el nuevo usuario en el backend con los datos procesados
      await registerUser({
        nombre: nombre.trim(),
        correo: email.trim(),
        cp: cp.trim(),
        contrasena: pass
      });
      
      // Redirección a la vista de éxito tras completar el registro de forma satisfactoria
      navigate('/success');
    } catch (err) {
      // Captura de errores devueltos por el servidor o la capa de red
      setFeedback(`⚠️ ${err.message}`);
    }
  };

  return (
    // Contenedor principal de la vista
    <div className="content-container">
      {/* Tarjeta contenedora visual del formulario de registro */}
      <div className="card">
        
        {/* Cabecera de la tarjeta con flecha a la izquierda del título */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', marginBottom: '1rem' }}>
          {/* Botón de flecha hacia atrás (Estilo: Negrito, más gordo y destacado) */}
          <button
            onClick={() => navigate('/login')}
            aria-label="Volver al inicio de sesión"
            style={{
              position: 'absolute',
              left: '0',
              background: 'none',
              border: 'none',
              fontSize: '2rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              color: 'var(--text-color, #111111)',
              padding: '0 5px',
              display: 'flex',
              alignItems: 'center',
              lineHeight: '1'
            }}
          >
            ←
          </button>
          
          <h2 style={{ margin: 0 }}>Crear Cuenta</h2>
        </div>

        {/* Renderizado condicional del banner de retroalimentación en caso de alerta o error */}
        {feedback && <div role="alert" className="feedback-banner">{feedback}</div>}

        {/* Formulario principal vinculado a la función asíncrona handleRegister */}
        <form onSubmit={handleRegister} style={{ textAlign: 'left' }}>
          
          {/* Campo: Nombre */}
          <div style={{ marginBottom: '1.2rem' }}>
            <label htmlFor="reg-name">Nombre:</label>
            <input
              id="reg-name"
              type="text"
              placeholder="Tu nombre"
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);
                setTouched((prev) => ({ ...prev, nombre: true }));
              }}
              onBlur={() => handleBlur('nombre')}
              style={{ borderColor: errors.nombre ? 'var(--error-color)' : '' }}
            />
            {errors.nombre && (
              <span style={{ color: 'var(--error-color)', fontSize: '0.8rem', display: 'block', marginTop: '4px' }}>
                ⚠️ {errors.nombre}
              </span>
            )}
          </div>

          {/* Campo: Email */}
          <div style={{ marginBottom: '1.2rem' }}>
            <label htmlFor="reg-email">Correo electrónico:</label>
            <input
              id="reg-email"
              type="text"
              placeholder="nombre@correo.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setTouched((prev) => ({ ...prev, email: true }));
              }}
              onBlur={() => handleBlur('email')}
              style={{ borderColor: errors.email ? 'var(--error-color)' : '' }}
            />
            {errors.email && (
              <span style={{ color: 'var(--error-color)', fontSize: '0.8rem', display: 'block', marginTop: '4px' }}>
                ⚠️ {errors.email}
              </span>
            )}
          </div>

          {/* Campo: Código Postal */}
          <div style={{ marginBottom: '1.2rem' }}>
            <label htmlFor="reg-cp">Código postal o zona:</label>
            <input
              id="reg-cp"
              type="text"
              placeholder="35001"
              value={cp}
              onChange={(e) => {
                setCp(e.target.value);
                setTouched((prev) => ({ ...prev, cp: true }));
              }}
              onBlur={() => handleBlur('cp')}
              style={{ borderColor: errors.cp ? 'var(--error-color)' : '' }}
            />
            {errors.cp && (
              <span style={{ color: 'var(--error-color)', fontSize: '0.8rem', display: 'block', marginTop: '4px' }}>
                ⚠️ {errors.cp}
              </span>
            )}
          </div>

          {/* Campo: Contraseña */}
          <div style={{ marginBottom: '1.2rem' }}>
            <label htmlFor="reg-pass">Contraseña:</label>
            <input
              id="reg-pass"
              type="password"
              placeholder="••••••••"
              value={pass}
              onChange={(e) => {
                setPass(e.target.value);
                setTouched((prev) => ({ ...prev, pass: true }));
              }}
              onBlur={() => handleBlur('pass')}
              style={{ borderColor: errors.pass ? 'var(--error-color)' : '' }}
            />
            {errors.pass && (
              <span style={{ color: 'var(--error-color)', fontSize: '0.8rem', display: 'block', marginTop: '4px' }}>
                ⚠️ {errors.pass}
              </span>
            )}
          </div>

          {/* Campo: Repetir Contraseña */}
          <div style={{ marginBottom: '1.2rem' }}>
            <label htmlFor="reg-confirm">Repetir contraseña:</label>
            <input
              id="reg-confirm"
              type="password"
              placeholder="••••••••"
              value={confirmPass}
              onChange={(e) => {
                setConfirmPass(e.target.value);
                setTouched((prev) => ({ ...prev, confirmPass: true }));
              }}
              onBlur={() => handleBlur('confirmPass')}
              style={{ borderColor: errors.confirmPass ? 'var(--error-color)' : '' }}
            />
            {errors.confirmPass && (
              <span style={{ color: 'var(--error-color)', fontSize: '0.8rem', display: 'block', marginTop: '4px' }}>
                ⚠️ {errors.confirmPass}
              </span>
            )}
          </div>

          {/* Campo: Términos y Condiciones */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                id="terms"
                checked={terms}
                onChange={(e) => {
                  setTerms(e.target.checked);
                  setTouched((prev) => ({ ...prev, terms: true }));
                }}
                style={{ width: 'auto', margin: 0 }}
              />
              <label htmlFor="terms" style={{ fontSize: '0.85rem' }}>Acepto los términos de uso</label>
            </div>
            {errors.terms && (
              <span style={{ color: 'var(--error-color)', fontSize: '0.8rem', display: 'block', marginTop: '4px' }}>
                ⚠️ {errors.terms}
              </span>
            )}
          </div>

          {/* Botón para procesar el envío del formulario */}
          <button type="submit" className="btn btn-primary">Crear cuenta</button>
        </form>

        {/* Botón para abrir el modal de cancelación */}
        <button
          onClick={() => setShowConfirmModal(true)}
          className="btn btn-secondary"
          style={{ marginTop: '15px' }}
        >
          Cancelar
        </button>

        {/* Modal accesible de confirmación de salida (Renderizado Condicional) */}
        {showConfirmModal && (
          <div role="dialog" aria-modal="true" className="modal">
            <p style={{ margin: '0 0 10px 0' }}>¿Estás seguro de que deseas cancelar el registro?</p>
            <button onClick={() => navigate('/login')} className="btn btn-danger">Sí, cancelar</button>
            <button onClick={() => setShowConfirmModal(false)} className="btn btn-secondary">Volver</button>
          </div>
        )}
      </div>
    </div>
  );
}