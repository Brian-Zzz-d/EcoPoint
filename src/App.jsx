import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import './App.css';

// Importación de todas las pantallas
import Splash from './pages/Splash';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Scanner from './pages/Scanner';
import ScannerResult from './pages/ScannerResult';
import WasteSearch from './pages/WasteSearch';
import SpecialWaste from './pages/SpecialWaste';
import CleanPointMap from './pages/CleanPointMap';
import CleanPointDetail from './pages/CleanPointDetail';
import Events from './pages/Events';
import CreateEvents from './pages/CreateEvents';
import EventDetail from './pages/EventDetail';
import Profile from './pages/Profile';
import Help from './pages/Help';
import Success from './pages/Success';
import NotFound from './pages/NotFound';

function AppContent({ darkMode, toggleDarkMode }) {
  const location = useLocation();

  const getHeaderTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'EcoPoint';
    if (path === '/login') return 'Iniciar Sesión';
    if (path === '/register') return 'Registro';
    if (path === '/home') return 'EcoPoint · Inicio';
    if (path === '/scanner') return 'Escáner de Producto';
    if (path === '/scan-result') return 'Resultado de Escaneo';
    if (path === '/search') return '¿Dónde lo tiro?';
    if (path === '/special-waste') return 'Residuos Especiales';
    if (path === '/map') return 'Puntos Limpios';
    if (path.startsWith('/map/')) return 'Detalle Punto Limpio';
    if (path === '/events') return 'Comunidad';
    if (path === '/events/create') return 'Nueva Quedada';
    if (path.startsWith('/events/')) return 'Detalle de Quedada';
    if (path === '/profile') return 'Mi Perfil';
    if (path === '/help') return 'Ayuda';
    if (path === '/success') return 'Confirmación';
    return 'EcoPoint';
  };

  return (
    <>
      <header
        style={{
          height: '52px',
          backgroundColor: 'var(--surface-color)',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 18px',
          position: 'sticky',
          top: 0,
          zIndex: 30,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <svg width="20" height="24" viewBox="0 0 42 50" fill="none" aria-hidden="true">
            <path
              d="M21 0C9.4 0 0 9.4 0 21C0 34.5 21 50 21 50C21 50 42 34.5 42 21C42 9.4 32.6 0 21 0Z"
              fill="var(--primary-color)"
            />
            <path
              d="M27 14C20 14 14 19 14 26C14 27 14.2 27.8 14.5 28.5C17.5 25.5 21.5 23 25 22C21.5 24.5 18.5 27.5 17 30C18.5 30.6 20.2 31 22 31C27.5 31 31 26.5 31 21C31 17 29.5 14 27 14Z"
              fill="#FFFFFF"
            />
          </svg>
          <span
            style={{
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 600,
              fontSize: '15px',
              color: 'var(--text-color)',
            }}
          >
            {getHeaderTitle()}
          </span>
        </div>

        <button
          onClick={toggleDarkMode}
          aria-label="Cambiar tema"
          style={{
            backgroundColor: 'var(--bg-color)',
            color: 'var(--text-color)',
            border: '1px solid var(--border-color)',
            borderRadius: '20px',
            padding: '5px 12px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {darkMode ? '☀️ Claro' : '🌙 Oscuro'}
        </button>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Splash />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/home" element={<Home />} />
          <Route path="/scanner" element={<Scanner />} />
          <Route path="/scan-result" element={<ScannerResult />} />
          <Route path="/search" element={<WasteSearch />} />
          <Route path="/special-waste" element={<SpecialWaste />} />
          <Route path="/map" element={<CleanPointMap />} />
          <Route path="/map/:id" element={<CleanPointDetail />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/create" element={<CreateEvents />} />
          <Route path="/events/:id" element={<EventDetail />} />
          <Route
            path="/profile"
            element={<Profile darkMode={darkMode} toggleDarkMode={toggleDarkMode} />}
          />
          <Route path="/help" element={<Help />} />
          <Route path="/success" element={<Success />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  // Persistencia de modo oscuro y tamaño de fuente al arrancar la aplicación
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('ecopoint_dark_mode') === 'true');

  useEffect(() => {
    localStorage.setItem('ecopoint_dark_mode', String(darkMode));
    if (darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [darkMode]);

  useEffect(() => {
    const isLarge = localStorage.getItem('ecopoint_large_text') === 'true';
    document.body.style.fontSize = isLarge ? '18px' : '16px';
  }, []);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  return (
    <Router>
      <AppContent darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
    </Router>
  );
}