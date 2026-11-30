// Pantalla de inicio de sesión (HU1, FR-001, FR-005).

import { useState } from 'react';
import { pedir } from '../services/api.js';
import { useSesion } from '../context/SesionContext.jsx';

export default function Login() {
  const { iniciarSesion } = useSesion();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [sacudir, setSacudir] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    setError('');

    // Validación espejo: la autoridad sigue siendo el backend (FR-018).
    if (!correo.trim() || !password) {
      setError('Revise los datos enviados.');
      setSacudir(true);
      return;
    }

    setCargando(true);
    try {
      const respuesta = await pedir('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ correo: correo.trim(), password }),
      });
      iniciarSesion(respuesta.token, respuesta.usuario);
    } catch (err) {
      // Mensaje genérico del backend: no revela si el correo existe.
      setError(err.message || 'No se pudo iniciar sesión.');
      setSacudir(true);
    } finally {
      setCargando(false);
    }
  }

  // Solo termina la sacudida de la tarjeta, no las animaciones de sus hijos.
  function terminarAnimacion(evento) {
    if (evento.target === evento.currentTarget) setSacudir(false);
  }

  return (
    <div className="contenedor-login">
      <aside className="login-imagen" aria-hidden="true">
        <div className="login-lema">
          <h2>
            Entrena fuerte,
            <br />
            <span>gestiona fácil.</span>
          </h2>
          <p>Membresías, pagos y accesos de tu gimnasio en un solo lugar.</p>
        </div>
      </aside>

      <main className="login-panel">
        <div className="login-entrada">
          <form
            className={`tarjeta formulario-login${sacudir ? ' con-error' : ''}`}
            onSubmit={enviar}
            onAnimationEnd={terminarAnimacion}
          >
            <div className="login-logo aparecer" style={{ '--orden': 0 }} aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
                <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />
              </svg>
            </div>
            <h1 className="aparecer" style={{ '--orden': 1 }}>Iniciar sesión</h1>
            <p className="textosuave aparecer" style={{ '--orden': 2 }}>Sistema de Gestión para Gimnasio</p>

            {error && <div className="mensaje-error">{error}</div>}

            <div className="campo aparecer" style={{ '--orden': 3 }}>
              <label htmlFor="correo">Correo</label>
              <input
                id="correo"
                type="email"
                autoComplete="username"
                placeholder="tucorreo@ejemplo.com"
                value={correo}
                onChange={(evento) => setCorreo(evento.target.value)}
                required
              />
            </div>

            <div className="campo aparecer" style={{ '--orden': 4 }}>
              <label htmlFor="password">Contraseña</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(evento) => setPassword(evento.target.value)}
                required
              />
            </div>

            <button type="submit" className="aparecer" style={{ '--orden': 5 }} disabled={cargando}>
              {cargando && <span className="girador" aria-hidden="true" />}
              {cargando ? 'Ingresando…' : 'Ingresar'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
