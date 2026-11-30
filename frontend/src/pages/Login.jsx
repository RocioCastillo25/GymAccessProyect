// Pantalla de inicio de sesión (HU1, FR-001, FR-005).

import { useState } from 'react';
import { pedir } from '../services/api.js';
import { useSesion } from '../context/SesionContext.jsx';

function prefiereMenosMovimiento() {
  return typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function Login() {
  const { iniciarSesion } = useSesion();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [sacudir, setSacudir] = useState(false);
  const [exito, setExito] = useState(false);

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
      // Breve animación de bienvenida antes de entrar; se omite si el sistema pide menos movimiento.
      setExito(true);
      await new Promise((resolver) => setTimeout(resolver, prefiereMenosMovimiento() ? 0 : 750));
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
      {/* Escena animada que resume lo que hace la app: acceso por rostro, membresías, pagos y rutinas. */}
      <aside className="login-escena" aria-hidden="true">
        <div className="escena-rejilla" />

        <div className="escaner">
          <div className="escaner-visor">
            <div className="escaner-ondas">
              <span />
              <span />
              <span />
            </div>

            <div className="escaner-marco">
              <i className="esquina sup-izq" />
              <i className="esquina sup-der" />
              <i className="esquina inf-izq" />
              <i className="esquina inf-der" />

              <svg className="escaner-rostro" viewBox="0 0 120 140">
                <ellipse cx="60" cy="52" rx="28" ry="34" />
                <path d="M14 138c4-26 22-40 46-40s42 14 46 40" />
                <g className="puntos">
                  <circle cx="49" cy="48" r="2.2" />
                  <circle cx="71" cy="48" r="2.2" />
                  <circle cx="60" cy="60" r="2.2" />
                  <circle cx="51" cy="71" r="2.2" />
                  <circle cx="69" cy="71" r="2.2" />
                </g>
              </svg>

              <span className="escaner-laser" />
            </div>
          </div>

          <div className="escaner-estado">
            <span className="estado verificando">Verificando rostro…</span>
            <span className="estado concedido">✓ Acceso concedido</span>
          </div>
        </div>

        <ul className="escena-avisos">
          <li style={{ '--orden': 0 }}>
            <b>✓</b> Membresía activa
          </li>
          <li style={{ '--orden': 1 }}>
            <b>$</b> Pago registrado
          </li>
          <li style={{ '--orden': 2 }}>
            <b>▲</b> Progreso +5 %
          </li>
          <li style={{ '--orden': 3 }}>
            <b>≡</b> Rutina asignada
          </li>
        </ul>

        <div className="login-lema">
          <h2>
            <span className="linea" style={{ '--orden': 0 }}>
              <span>Entrena fuerte,</span>
            </span>
            <span className="linea" style={{ '--orden': 1 }}>
              <span className="acento">gestiona fácil.</span>
            </span>
          </h2>
          <p>Membresías, pagos y accesos de tu gimnasio en un solo lugar.</p>
        </div>
      </aside>

      <main className="login-panel">
        <div className="login-orbes" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="login-entrada">
          <form
            className={`tarjeta formulario-login${sacudir ? ' con-error' : ''}${exito ? ' con-exito' : ''}`}
            onSubmit={enviar}
            onAnimationEnd={terminarAnimacion}
          >
            <div className="login-logo aparecer" style={{ '--orden': 0 }}>
              <img
                src="/img/gymaccess-logo-horizontal.png"
                alt="Logo de GymAccess"
                width="784"
                height="563"
              />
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

            <button
              type="submit"
              className={`aparecer${exito ? ' boton-exito' : ''}`}
              style={{ '--orden': 5 }}
              disabled={cargando}
            >
              {exito ? (
                <>
                  <svg className="check" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                  ¡Bienvenido!
                </>
              ) : (
                <>
                  {cargando && <span className="girador" aria-hidden="true" />}
                  {cargando ? 'Ingresando…' : 'Ingresar'}
                </>
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
