# TourLocal - Guías y Experiencias Turísticas en La Paz

Aplicación web interactiva que conecta turistas con experiencias locales auténticas y guías especializados en la ciudad de La Paz, Bolivia.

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

## Tecnologías

- **Frontend:** React 19 + Vite, React Router v7, CSS modular con Design Tokens.
- **Backend:** Node.js v24 + Express 5.
- **Base de Datos:** PostgreSQL en Supabase, conectado desde el backend mediante `pg`.

## Flujo principal

1. **Explorar destinos:** `/explorar` (filtrado por categorías y búsqueda).
2. **Detalle del destino:** `/lugares/:id` (información, fotos, guía asignado y precio).
3. **Perfil del guía:** `/guias/:id` (biografía, reseñas y calificaciones).
4. **Agendar visita:** `/agendar/:id` (selección de fecha y horarios disponibles).
5. **Confirmar reserva:** `/confirmar-reserva` (cálculo de tarifa y confirmación POST).
6. **Reserva realizada:** `/reserva-confirmada` (generación de código `TL-...`).
7. **Historial de reservas:** `/historial` (listado persistente de reservas próximas y pasadas).
8. **Cancelar reserva:** `/cancelar-reserva/:id` (confirmación y borrado DELETE).

## Equipo y aportes

| Integrante | Cuenta de GitHub | Páginas y componentes | Endpoints y base de datos |
| :--- | :--- | :--- | :--- |
| **Esther Daza** | `CrisDaz` | `ExplorePage`, `PlaceDetailPage`, `CategoryPill`, `FeaturedCard`, `SearchBar` | `GET /api/destinos`, `GET /api/destinos/:id`, `GET /api/atracciones-cercanas`, tablas `destinations` y `guides` en SQLite |
| **Andrea Guachalla** | `Andrea Guachalla` | `GuideProfilePage`, `ExperienceDetailPage`, `UserProfilePage`, `EditProfilePage`, `GuideCard` | `GET /api/guias`, `GET /api/guias/:id`, consultas de guías en SQLite |
| **Naomi Flores** | `Naomi Flores` | `ScheduleVisitPage`, `SlotCard`, `RateExperiencePage` | `GET /api/horarios`, `GET /api/horarios/:id`, tabla `schedules` en SQLite |
| **Valentina Bravo** | `valele` / `ValentinaBravoF` | `ConfirmReservationPage`, `HistoryPage`, `CancelBookingPage`, `Button`, `HeaderBar` | `POST /api/reservas`, `DELETE /api/reservas/:id`, tablas `reservations` y `saved_places` en SQLite |
