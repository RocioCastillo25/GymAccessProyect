# Sistema de Gestión para Gimnasio

Plataforma web para administrar clientes, membresías, pagos y accesos mediante reconocimiento
facial. Proyecto académico desarrollado en cuatro sprints.

**Estado actual**: Sprint 4 completado (reportes financieros y de accesos, exportación CSV/PDF,
alertas de vencimiento próximo y optimización de índices), sobre la base de los Sprints 1, 2 y 3,
más la consulta operativa de pagos y adeudos de la funcionalidad 005 y el cierre de membresías,
pagos y acceso facial de la funcionalidad 006.

## Estructura del proyecto

```text
├── frontend/    # Aplicación React (JavaScript)
├── backend/     # API REST con Node.js, Express y ES Modules
├── database/    # Migraciones, semillas y scripts SQL de MySQL local
├── docs/        # Contexto maestro, reglas y alcance de cada sprint
└── specs/       # Especificación, plan y tareas de cada funcionalidad
```

## Alcance por sprint

- **Sprint 1**: autenticación con JWT, usuarios, roles, clientes y estructura base.
- **Sprint 2**: membresías, pagos y control de acceso con reconocimiento facial.
- **Sprint 3**: entrenadores, asignación de entrenador a cliente, rutinas con ejercicios,
  objetivos y progresos, consulta del cliente, dashboard administrativo y personal asignado.
- **Sprint 4**: reportes financieros y de accesos por rango de fechas, exportación a CSV/PDF,
  alertas de membresías por vencer e índices de optimización en MySQL.

El detalle de cada sprint está en `docs/sprint-1.md`, `docs/sprint-2.md`, `docs/sprint-3.md` y
`docs/sprint-4.md`. El reporte explicativo del Sprint 4 está en `docs/reporte-sprint-4.md`.

### Módulos del Sprint 3

| Módulo | Pantalla | Endpoints principales | Roles |
|--------|----------|-----------------------|-------|
| Entrenadores | `Entrenadores.jsx` | `/api/entrenadores` | administrador (gestión), recepcionista (consulta) |
| Asignaciones | `Asignaciones.jsx` | `/api/asignaciones` | administrador, recepcionista |
| Rutinas | `Rutinas.jsx` | `/api/rutinas` | entrenador |
| Objetivos y progresos | `Progreso.jsx` | `/api/objetivos`, `/api/progresos` | entrenador (gestión), administrador y recepcionista (consulta) |
| Mi entrenamiento | `MiEntrenamiento.jsx` | `/api/rutinas/yo`, `/api/objetivos/yo`, `/api/progresos/yo` | cliente |
| Dashboard | `Dashboard.jsx` | `/api/dashboard`, `/api/dashboard/personal` | administrador, recepcionista (resumen operativo) |
| Personal asignado | `PersonalAsignado.jsx` | `/api/asignaciones/entrenador/:idEntrenador` | administrador, recepcionista, entrenador (carga propia) |

La migración del sprint es `database/migrations/003_sprint3_entrenadores_rutinas.sql` y crea las
tablas `entrenadores`, `asignaciones_entrenador`, `rutinas`, `ejercicios_rutina`,
`objetivos_entrenamiento` y `progresos_clientes` en InnoDB con `utf8mb4`.

### Módulos del Sprint 4

| Módulo | Pantalla | Endpoints principales | Roles |
|--------|----------|-----------------------|-------|
| Reportes financieros y de accesos | `Reportes.jsx` | `/api/reports/financial`, `/api/reports/access` | administrador |
| Clientes vencidos | `Reportes.jsx` | `/api/reports/expired-clients` | administrador, recepcionista |
| Exportaciones | `Reportes.jsx` | `POST /api/reports/exports` | administrador (financiero/accesos), administrador y recepcionista (vencidos) |
| Alertas de vencimiento | `Dashboard.jsx`, `Membresias.jsx` | `/api/reports/expiring-memberships` | administrador, recepcionista |

Las migraciones del sprint son `004_sprint4_optimizacion_reportes.sql` y
`006_sprint4_indices_compuestos.sql`. La primera agrega índices simples y la segunda índices
compuestos reejecutables sobre `pagos` (`estado`, `fecha_pago`, `metodo_pago`), `accesos`
(`fecha_hora`, `resultado`, `id_cliente`), `membresias` (`estado`, `fecha_fin`, `id_cliente`),
`rostros` (`estado`) y `clientes` (`apellido`, `nombre`).

Además, `database/migrations/005_tipos_membresia_iniciales.sql` carga seis tipos de membresía
iniciales (Diario, Semanal, Mensual, Trimestral, Semestral y Anual) para poder asignarlos desde el
módulo de Membresías. La migración es reejecutable y no duplica los tipos existentes.

### Consulta de pagos y adeudos (funcionalidad 005)

Operaciones de solo lectura sobre el historial existente: no crean migraciones, no modifican
`POST /api/pagos` y resuelven al cliente de las consultas propias desde el correo del token JWT.

| Endpoint | Consulta | Roles autorizados |
|----------|----------|-------------------|
| `GET /api/pagos` | Historial general con filtros de fecha, cliente y estado, y paginación | administrador, recepcionista |
| `GET /api/pagos/mios` | Pagos del cliente autenticado, con los mismos filtros y paginación | cliente |
| `GET /api/pagos/adeudos` | Adeudos agrupados por cliente, con filtro opcional de cliente y paginación | administrador, recepcionista |
| `GET /api/pagos/adeudos/mios` | Adeudo del cliente autenticado, sin paginación | cliente |

El adeudo es la suma de los pagos con estado `pendiente`; los pagos `completados` y `cancelados` no
cuentan. Las consultas propias ignoran cualquier `idCliente` enviado: el resultado siempre corresponde
al cliente de la sesión. La paginación usa `limite` (50 por defecto, 200 como máximo) y `offset` (0
por defecto).

| Vista | Ruta | Roles autorizados |
|-------|------|-------------------|
| Registro de pagos | `/payments` | administrador, recepcionista |
| Historial de pagos | `/payments/historial` | administrador, recepcionista |
| Adeudos por cliente | `/payments/adeudos` | administrador, recepcionista |
| Mis pagos | `/me/payments` | cliente |
| Mis adeudos | `/me/payments/adeudos` | cliente |

Sin token las respuestas son `401`; con un rol no autorizado, `403`. Los entrenadores no pueden
consultar pagos ni adeudos. La validación detallada está en
`specs/005-consulta-pagos-adeudos/quickstart.md`.

### Cierre de membresías, pagos y acceso facial (funcionalidad 006)

Completa los pendientes de la funcionalidad 002 sin crear migraciones nuevas ni modificar
`POST /api/pagos`.

| Endpoint | Operación | Roles autorizados |
|----------|-----------|-------------------|
| `POST /api/membresias/:id/renovar` | Renueva conservando la membresía anterior | administrador, recepcionista |
| `POST /api/rostros` | Registra el descriptor facial sin devolverlo | administrador, recepcionista |
| `PUT /api/rostros/:idCliente` | Actualiza el descriptor facial | administrador, recepcionista |
| `GET /api/rostros/:idCliente` | Consulta solo el estado del rostro | administrador, recepcionista |
| `POST /api/accesos/validar` | Identifica al cliente y registra el intento | administrador, recepcionista |
| `GET /api/accesos` | Historial de accesos con filtros | administrador, recepcionista, entrenador |
| `GET /api/accesos/:id` | Detalle de un acceso | administrador, recepcionista |
| `GET /api/accesos/yo` | Accesos propios del cliente | cliente |
| `GET /api/auditoria` | Consulta de auditoría con filtros | administrador |

La renovación inicia en `max(fecha_fin anterior, hoy)` cuando la membresía está vigente y en hoy
cuando está vencida, suspendida o cancelada; la fila anterior se conserva. La captura facial es un
componente reutilizable (`CapturaFacial.jsx`) con un máximo de intentos configurable.

| Vista | Ruta | Roles autorizados |
|-------|------|-------------------|
| Control de acceso | `/access` | administrador, recepcionista |
| Historial de accesos | `/access/historial` | administrador, recepcionista, entrenador |
| Mis accesos | `/me/access` | cliente |
| Auditoría | `/audit` | administrador |

## Requisitos previos

- Node.js 20 o superior
- MySQL 8 o superior ejecutándose en local (host y puerto configurados en `backend/.env` mediante
  `DB_HOST` y `DB_PORT`)
- Cámara web para la captura facial; los modelos se sirven desde `frontend/public/models/` y no
  requieren descargas adicionales en tiempo de ejecución

## Instalación

```powershell
# 1. Dependencias
cd backend; npm install; cd ..
cd frontend; npm install; cd ..

# 2. Variables de entorno
copy .env.example .env
copy backend\.env.example backend\.env
# Editar .env y backend\.env con las credenciales reales de MySQL y un JWT_SECRET propio
# Configurar también SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD (mínimo 8 caracteres) y SEED_ADMIN_NAME
# Opcional: FACIAL_UMBRAL=0.6, FACIAL_MAX_INTENTOS=3 y VITE_FACIAL_MAX_INTENTOS=3

# 3. Base de datos: crearla, migrar y sembrar el administrador inicial
node database/scripts/aplicar-migraciones.js
```

La migración `002_sprint2_facial_accesos.sql` crea `rostros`, `accesos` y `auditoria`; las variables
`FACIAL_UMBRAL` y `FACIAL_MAX_INTENTOS` ajustan el umbral y los reintentos de la captura facial.

## Ejecución del Sprint 4

```powershell
# 1. Aplicar las migraciones 004 a 006 (son reejecutables; omiten lo ya aplicado)
node database/scripts/aplicar-migraciones.js

# 2. Terminal 1: backend (http://localhost:3000)
cd backend; npm run dev

# 3. Terminal 2: frontend (http://localhost:5173)
cd frontend; npm run dev
```

Abrir `http://localhost:5173`, iniciar sesión como administrador y entrar a **Reportes**. El panel
de **Dashboard** muestra las membresías que vencen en los próximos 5 días. El recepcionista también
puede consultar y exportar el reporte de clientes vencidos.

La configuración de CORS es opcional. Si se define `CORS_ORIGIN`, se aceptan uno o varios orígenes
separados por comas, por ejemplo `CORS_ORIGIN=http://localhost:5173`. Si queda vacío, el entorno de
desarrollo mantiene el comportamiento abierto.

## Despliegue en Railway

En producción se despliega un solo servicio: Express atiende la API bajo `/api` y, con
`NODE_ENV=production`, también sirve el frontend compilado de `frontend/dist`. El `package.json`
de la raíz define los scripts que usa Railway:

| Script | Uso |
|--------|-----|
| `npm run build` | Instala las dependencias del backend y del frontend y compila el frontend |
| `npm start` | Arranca el backend |
| `npm run migrate` | Aplica las migraciones y crea el administrador inicial (ambos son reejecutables) |

Pasos:

1. Crear un proyecto en Railway con una base de datos **MySQL**.
2. Agregar el repositorio de GitHub como servicio y dejar el **Root Directory** en `/`.
3. En **Settings → Deploy**, poner `npm run migrate` como **Pre-deploy Command**.
4. En **Variables**, definir:

   ```text
   DB_HOST=${{MySQL.MYSQLHOST}}
   DB_PORT=${{MySQL.MYSQLPORT}}
   DB_USER=${{MySQL.MYSQLUSER}}
   DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
   DB_NAME=${{MySQL.MYSQLDATABASE}}
   JWT_SECRET=<clave larga y aleatoria>
   JWT_EXPIRES_IN=60m
   NODE_ENV=production
   FACIAL_UMBRAL=0.6
   FACIAL_MAX_INTENTOS=3
   VITE_FACIAL_MAX_INTENTOS=3
   SEED_ADMIN_EMAIL=<correo del administrador>
   SEED_ADMIN_PASSWORD=<contraseña de al menos 8 caracteres>
   SEED_ADMIN_NAME=Administrador
   ```

   `PORT` la asigna Railway y `CORS_ORIGIN` no es necesaria porque la API y el frontend comparten
   dominio.
5. En **Settings → Networking**, generar un dominio público. El HTTPS que da Railway es necesario
   para que el navegador permita usar la cámara del reconocimiento facial.

## Pruebas

```powershell
cd backend; npm test
cd frontend; npm test
```

Resultado actual: 225 pruebas del backend y 93 pruebas del frontend, todas aprobadas.

## Rendimiento

```powershell
# Crea o renueva 200 clientes, 10,000 pagos y 50,000 accesos de prueba
node database/seeds/semilla-rendimiento-sprint4.js

# Mide las consultas de reportes y validación facial, y muestra EXPLAIN
node database/scripts/medir-rendimiento.js
```

Con la semilla local, el reporte financiero promedia menos de 15 ms, el reporte de accesos menos de
200 ms y la consulta de descriptores faciales menos de 5 ms, por debajo de los objetivos de 3 s y
200 ms.

## Validación del Sprint 4

1. Como administrador, abrir **Reportes**, elegir un rango de fechas y consultar el reporte
   financiero: debe mostrar ingresos totales, cantidad de pagos y desglose por método de pago.
2. Consultar el reporte de accesos: debe mostrar permitidos, rechazados, total y desglose por tipo.
3. Exportar ambos reportes a CSV y comprobar que el archivo se descarga con los datos filtrados.
4. Usar **Imprimir / PDF** y verificar que solo se imprime el reporte, sin el menú de navegación.
5. Consultar y exportar el reporte de clientes vencidos; debe mostrar una fila por cliente, sin
   adeudos monetarios ni datos biométricos.
6. En **Dashboard**, confirmar la lista de membresías por vencer (5 días) y su enlace a
   **Membresías**, donde las filas próximas a vencer aparecen resaltadas.
7. Iniciar sesión como recepcionista: debe ver las alertas y el reporte de clientes vencidos, pero
   no los reportes financieros ni de accesos. Un entrenador o cliente tampoco debe acceder a
   `/api/reports/*`.

Las guías de los sprints anteriores siguen disponibles en
`specs/001-sprint-1-base-sistema/quickstart.md`,
`specs/002-membresias-pagos-acceso-facial/quickstart.md` y
`specs/003-entrenadores-rutinas-dashboard/quickstart.md`.

## Convenciones

- Backend y scripts de `database/scripts/` con ES Modules (`"type": "module"`).
- Frontend sin acceso directo a MySQL: toda consulta pasa por la API REST.
- Comentarios, documentación y mensajes para la persona usuaria en español.
- Commits con Conventional Commits: `tipo(alcance): descripción en español`.

## Integración con Jira mediante MCP

El proyecto incluye una configuración de workspace para conectar VS Code y GitHub Copilot con el
servidor remoto oficial de Atlassian. Esta integración es para las herramientas de desarrollo; no
agrega dependencias ni modifica la aplicación web.

1. Abrir el proyecto en VS Code con GitHub Copilot habilitado.
2. Abrir `.vscode/mcp.json` y elegir **Start** para el servidor `atlassian` (o ejecutar
   **MCP: List Servers** desde la paleta de comandos y arrancarlo).
3. Completar el inicio de sesión de Atlassian en el navegador y aprobar la autorización OAuth.
4. Usar Copilot para consultar o administrar Jira. Las acciones disponibles respetan los permisos
   de la cuenta autenticada.

No se guardan credenciales ni tokens en el repositorio. La autenticación se realiza mediante OAuth
2.1; revisa las acciones que modifiquen Jira antes de confirmarlas. Consulta la
[guía oficial de Atlassian](https://support.atlassian.com/atlassian-ai-gateway/docs/get-started-with-the-atlassian-remote-mcp-server/)
si necesitas solucionar problemas de conexión.
