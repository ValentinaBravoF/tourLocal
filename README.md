# TourLocal - Guías y Experiencias Turísticas en La Paz

Aplicación web interactiva que conecta turistas con experiencias locales auténticas y guías especializados en la ciudad de La Paz, Bolivia.

## Direcciones publicadas y APK

- **Aplicación web publicada (Render):** https://tourlocal-1.onrender.com
- **API REST publicada (Render):** https://tourlocal.onrender.com
- **Health check de la API:** https://tourlocal.onrender.com/api/health
- **Repositorio móvil y APK definitiva (`v1.0.0`):** https://github.com/valeleuwu28/tourlocalAppmovil (perfil EAS `preview`, configurada para consumir la API publicada en Render)
- **Plan y registro de pruebas funcionales (12 casos sobre Render):** [PRUEBAS.md](./PRUEBAS.md)

## Arquitectura del sistema

TourLocal implementa una **arquitectura cliente-servidor** donde la aplicación web (React + Vite) y la aplicación móvil Android (React Native + Expo) funcionan como clientes independientes que consumen la misma API REST en Render mediante solicitudes HTTP/JSON, persistiendo toda la información de forma compartida en **PostgreSQL (Supabase)**.

```mermaid
flowchart LR
    Web["Cliente Web\nReact 19 + Vite + React Router\n(Render Static Site)"]
    Movil["Cliente Móvil APK\nReact Native + Expo\n(Android v1.0.0)"]
    API["API REST Backend\nNode.js + Express 5\n(Render Web Service)"]
    DB[("Base de Datos en la Nube\nPostgreSQL en Supabase\nusers · destinations · guides\nschedules · reservations\nsaved_places · experience_ratings")]

    Web -- "HTTP / JSON (VITE_API_URL)" --> API
    Movil -- "HTTP / JSON (DEFAULT_SERVER_URL)" --> API
    API -- "Pool SSL (pg)" --> DB
```

### Decisiones técnicas y migración a PostgreSQL (Supabase)

- **Migración de SQLite a PostgreSQL en Supabase:** Inicialmente el backend almacenaba los datos en un archivo local SQLite (`backend/tourlocal.db`). Al desplegar en el plan gratuito de Render, se detectó en pruebas que el disco del contenedor es efímero y los datos creados se perdían tras reinicios o redeploys. Para garantizar persistencia real y sincronización en vivo entre la web y la APK, se migró la capa de datos a **PostgreSQL en Supabase** usando el driver `pg` con SSL.
- **API REST centralizada (`Node.js + Express 5`):** Permite compartir validaciones, reglas de negocio y consultas entre ambos clientes sin exponer credenciales de la base de datos en el frontend o en la APK.
- **Mapas con librerías reales:** La web integra **Leaflet** (`DestinationMap.jsx`) con capas OpenStreetMap / satélite Esri, y la aplicación móvil utiliza **react-native-maps** (`DestinationMapCard.js`) con marcador nativo y enlaces GPS.

### Endpoints principales de la API

- `GET /api/health`: verificación de disponibilidad del servicio.
- `GET /api/destinos`, `GET /api/destinos/:id` y `GET /api/atracciones-cercanas`: catálogo de experiencias, detalle y validación HTTP `400`/`404`.
- `GET /api/horarios` y `GET /api/guias`: consulta de turnos disponibles y perfiles de guías.
- `POST /api/users/login`, `POST /api/users/register`, `GET/PUT /api/users/profile`: autenticación y gestión de perfil.
- `GET/POST/DELETE /api/guardados`: destinos favoritos por usuario (`X-User-Id`).
- `GET/POST/DELETE /api/reservas`: historial, creación y cancelación de reservas compartidas entre web y APK.
- `POST /api/calificaciones`: registro de calificaciones con estrellas y comentarios.

### Modelo de datos (PostgreSQL en Supabase)

El esquema relacional definido en [backend/src/db.js](./backend/src/db.js) gestiona 7 tablas principales:
- `users`: cuentas de viajeros (`id`, `nombre`, `email`, `password`, `telefono`, `ciudad`, `fecha_registro`, `foto`).
- `destinations`: catálogo turístico (`id`, `title`, `name`, `location`, `image`, `tag`, `duration`, `category`, `rating`, `reviews`, `description`, `price`, `guide` JSONB).
- `guides`: guías locales verificados (`id`, `name`, `location`, `rating`, `reviews`, `avatar`, `description`, `quote`).
- `schedules`: franjas horarias disponibles (`id`, `time`, `period`, `status`, `remaining`).
- `reservations`: reservas realizadas desde web o móvil (`id`, `user_id`, `codigo`, `experiencia`, `fecha`, `horario`, `participantes`, `total`, `estado`).
- `saved_places`: destinos favoritos guardados por usuario (`id`, `user_id`, `destination_id`, `created_at`).
- `experience_ratings`: calificaciones y comentarios enviados desde la aplicación (`id`, `destination_id`, `user_id`, `stars`, `comment`, `created_at`).

## Cómo ejecutar

1. Instalar dependencias del frontend (en la raíz del proyecto):
   ```bash
   npm install
   ```
2. Instalar dependencias del backend:
   ```bash
   cd backend
   npm install
   ```
3. Iniciar el servidor API (Terminal 1):
   ```bash
   cd backend
   npm run dev
   ```
   Define `DATABASE_URL` con la cadena de conexión PostgreSQL de Supabase antes de iniciar el backend. Al arrancar, el backend crea las tablas y carga destinos, guías y horarios iniciales si están vacíos.
   *Servidor API disponible en: http://localhost:3000*

4. Iniciar la aplicación web (Terminal 2):
   ```bash
   npm run dev
   ```
   *Aplicación web disponible en: http://localhost:5173*

   Configura `VITE_API_URL` en el `.env` de la raíz con el origen de la API. Si se omite, en desarrollo se usa el proxy local de Vite hacia `http://localhost:3000`. En producción, configura `VITE_API_URL` durante la compilación y añade el origen del frontend a `CORS_ORIGINS` del backend.

## Supabase y despliegue del backend en Render

1. Crea un proyecto en Supabase y copia su cadena de conexión PostgreSQL desde la configuración de base de datos. No publiques esa cadena ni la agregues al repositorio.
2. En Render, crea un **Blueprint** conectado a este repositorio; Render detectará `render.yaml` y solicitará `DATABASE_URL` y `CORS_ORIGINS`.
3. Usa la cadena PostgreSQL de Supabase como `DATABASE_URL` en Render. Configura `CORS_ORIGINS` con el origen público del frontend, sin barra final; separa varios orígenes con comas.
4. Despliega y comprueba `https://<url-del-backend>/api/health`.

El servicio usa Node.js 22.5 o superior. El esquema y los datos iniciales de catálogo se crean al iniciar el backend; los datos que ya existan en `backend/tourlocal.db` no se copian automáticamente y requieren una migración aparte.

## Tecnologías y justificación

| Tecnología | Uso en TourLocal | Por qué se eligió |
| :--- | :--- | :--- |
| **React 19 + Vite** | Frontend web | Interfaces basadas en componentes reutilizables y compilación rápida para despliegue estático. |
| **React Router v7** | Navegación SPA web | Manejo declarativo de rutas (`/explorar`, `/lugares/:id`, `/agendar/:id`, `/historial`, `/cancelar-reserva/:id`). |
| **Leaflet** | Mapas interactivos en web | Librería ligera de código abierto con capas OpenStreetMap y satélite sin costos de licencia. |
| **React Native + Expo + EAS** | App móvil Android (`v1.0.0`) | Reutiliza la base de JavaScript/React del equipo, usa componentes nativos (`react-native-maps`) y genera la APK en la nube con EAS. |
| **Node.js v24 + Express 5** | Backend / API REST | Unifica validaciones y reglas de negocio en un mismo ecosistema JavaScript para ambos clientes. |
| **PostgreSQL (Supabase)** | Base de datos en la nube | Reemplazó a SQLite para evitar pérdida de datos en el almacenamiento efímero de Render y permitir sincronización real web-móvil. |
| **Render** | Publicación web y API | Aloja el Static Site del frontend y el Web Service de la API mediante URLs públicas HTTPS. |

## Instalación de la APK móvil (`v1.0.0`)

1. Descarga el archivo `.apk` generado con EAS (`profile: preview`) desde el repositorio móvil [tourlocalAppmovil](https://github.com/valeleuwu28/tourlocalAppmovil) (tag `v1.0.0`).
2. En Android, habilita la opción **Instalar aplicaciones de orígenes desconocidos** para el navegador o gestor de archivos e instala la app **TourLocal**.
3. Abre **TourLocal** con datos móviles o Wi-Fi: la APK ya viene apuntando por defecto a `https://tourlocal.onrender.com` (es recomendable abrir `/api/health` unos segundos antes para despertar la instancia gratuita de Render).

## Flujo principal

1. **Explorar destinos:** `/explorar` (filtrado por categorías y búsqueda).
2. **Detalle del destino:** `/lugares/:id` (información, fotos, guía asignado y precio).
3. **Perfil del guía:** `/guias/:id` (biografía, reseñas y calificaciones).
4. **Agendar visita:** `/agendar/:id` (selección de fecha y horarios disponibles).
5. **Confirmar reserva:** `/confirmar-reserva` (cálculo de tarifa y confirmación POST).
6. **Reserva realizada:** `/reserva-confirmada` (generación de código `TL-...`).
7. **Historial de reservas:** `/historial` (listado persistente de reservas próximas y pasadas).
8. **Cancelar reserva:** `/cancelar-reserva/:id` (confirmación y borrado DELETE).

## Versiones y tags

- **Repositorio web (`tourLocal`):** `v1.0` (MVP web: búsqueda y reservas) y `v1.0.1` (correcciones e integración Render/Supabase).
- **Repositorio móvil (`tourlocalAppmovil`):** `v1.0.0` (APK definitiva TourLocal).

## Equipo y aportes

| Integrante | Cuenta de GitHub | Páginas y componentes | Endpoints y base de datos |
| :--- | :--- | :--- | :--- |
| **Esther Daza** | `CrisDaz` | `ExplorePage`, `PlaceDetailPage`, `AllPlacesPage`, `SavedPlacesPage`, `DestinationMap`, `CategoryPill`, `FeaturedCard`, `SearchBar`, `PRUEBAS.md` | `GET /api/destinos`, `GET /api/destinos/:id`, `GET /api/atracciones-cercanas`, tablas `destinations` y `guides` en PostgreSQL (Supabase) |
| **Andrea Guachalla** | `Andrea Guachalla` | `GuideProfilePage`, `ExperienceDetailPage`, `UserProfilePage`, `EditProfilePage`, `GuideCard`, matriz inicial de `PRUEBAS.md` | `GET /api/guias`, `GET /api/guias/:id`, consultas de guías en PostgreSQL (Supabase) |
| **Naomi Flores** | `Naomi Flores` | `ScheduleVisitPage`, `SlotCard`, `RateExperiencePage` | `GET /api/horarios`, `GET /api/horarios/:id`, tablas `schedules` y `experience_ratings` en PostgreSQL (Supabase) |
| **Valentina Bravo** | `valele` / `ValentinaBravoF` | `ConfirmReservationPage`, `HistoryPage`, `CancelBookingPage`, `Button`, `HeaderBar` | `POST /api/reservas`, `DELETE /api/reservas/:id`, tablas `reservations` y `saved_places` en PostgreSQL (Supabase) y migración a Supabase/Render |
