import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getUserId } from '../services/authService';
import { createEvento } from '../services/eventosService';
import { getPuntos } from '../services/puntosService';

export default function CreateEvents() {
  const navigate = useNavigate();
  const userId = getUserId();
  const today = new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD en hora local

  const [form, setForm] = useState({ titulo: '', fecha: '', hora: '', puntoEncuentro: '', idPunto: '' });
  const [errors, setErrors] = useState({});
  const [puntos, setPuntos] = useState([]);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  // Puntos limpios para el desplegable de destino
  useEffect(() => {
    let ignore = false;
    getPuntos().then((p) => { if (!ignore) setPuntos(p); }).catch(() => {});
    return () => { ignore = true; };
  }, []);

  const set = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  // Validación de campos
  const validate = () => {
    const e = {};
    if (form.titulo.trim().length < 3) e.titulo = 'El título es obligatorio (mínimo 3 caracteres).';
    if (!form.fecha) e.fecha = 'Elige una fecha.';
    else if (form.fecha < today) e.fecha = 'La fecha no puede estar en el pasado.';
    if (!form.hora) e.hora = 'Elige una hora.';
    if (!form.puntoEncuentro.trim()) e.puntoEncuentro = 'Indica dónde quedáis.';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    setServerError('');
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      await createEvento({
        titulo: form.titulo.trim(),
        fecha: form.fecha,
        hora: form.hora,
        puntoEncuentro: form.puntoEncuentro.trim(),
        idOrganizador: userId,
        idPunto: form.idPunto || null,
      });
      navigate('/events');
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  };

  const fieldError = (name) =>
    errors[name] && <p id={`err-${name}`} role="alert" className="field-error">⚠️ {errors[name]}</p>;

  return (
    <div className="mobile-view">
      <div className="mobile-body">
        <header className="header-back">
          <button className="back-arrow" onClick={() => navigate(-1)} aria-label="Atrás">&lt;</button>
          <h1>Nueva quedada</h1>
        </header>

        {!userId ? (
          <p className="feedback-banner">
            Inicia sesión para crear una quedada. <Link to="/login">Ir al login</Link>
          </p>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="ev-titulo" className="form-label">Título del evento</label>
            <input
              id="ev-titulo" className="wf-input" type="text" value={form.titulo} onChange={set('titulo')}
              aria-invalid={Boolean(errors.titulo)} aria-describedby={errors.titulo ? 'err-titulo' : undefined}
            />
            {fieldError('titulo')}

            <label htmlFor="ev-fecha" className="form-label">Fecha</label>
            <input
              id="ev-fecha" className="wf-input" type="date" min={today} value={form.fecha} onChange={set('fecha')}
              aria-invalid={Boolean(errors.fecha)} aria-describedby={errors.fecha ? 'err-fecha' : undefined}
            />
            {fieldError('fecha')}

            <label htmlFor="ev-hora" className="form-label">Hora</label>
            <input
              id="ev-hora" className="wf-input" type="time" value={form.hora} onChange={set('hora')}
              aria-invalid={Boolean(errors.hora)} aria-describedby={errors.hora ? 'err-hora' : undefined}
            />
            {fieldError('hora')}

            <label htmlFor="ev-punto" className="form-label">Punto de encuentro</label>
            <input
              id="ev-punto" className="wf-input" type="text" placeholder="Plaza del barrio"
              value={form.puntoEncuentro} onChange={set('puntoEncuentro')}
              aria-invalid={Boolean(errors.puntoEncuentro)}
              aria-describedby={errors.puntoEncuentro ? 'err-puntoEncuentro' : undefined}
            />
            {fieldError('puntoEncuentro')}

            <label htmlFor="ev-destino" className="form-label">Punto Limpio de destino (opcional)</label>
            <select id="ev-destino" className="wf-input" value={form.idPunto} onChange={set('idPunto')}>
              <option value="">Sin destino fijo</option>
              {puntos.map((p) => (
                <option key={p.idPunto} value={p.idPunto}>{p.direccion}</option>
              ))}
            </select>

            {serverError && <p role="alert" className="field-error">⚠️ {serverError}</p>}

            <button type="submit" className="wf-btn-green" disabled={saving}>
              {saving ? 'Creando...' : 'Crear quedada'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}