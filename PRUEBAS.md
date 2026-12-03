# Plan y Registro de Pruebas Funcionales — TourLocal

## Información general
- **Responsable de QA:** Andrea Guachalla (con pruebas de API/endpoints por Esther Daza)
- **Base de datos:** PostgreSQL (Supabase)
- **URL API (Render):** https://tourlocal.onrender.com
- **URL Web (Render):** https://tourlocal-1.onrender.com
- **Versión APK:** v1.0.0 (en compilación / perfil `preview` EAS)
- **Usuario de prueba:** `sofia.martinez@gmail.com` / `supersecret123` (ID: `1`)

## Matriz de pruebas

| ID | Prueba | Responsable | Pasos | Resultado esperado | Resultado obtenido | Estado (✓ / ✗) | Evidencia |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **P01** | Buscar destinos por categoría | Esther | Consultar `GET /api/destinos?categoria=Parques` en la URL de Render. | HTTP `200` con arreglo JSON de destinos de categoría `Parques` (ej. Letrero "LA PAZ", Valle de la Luna, Mirador Killi Killi). | HTTP `200 OK`: devuelve arreglo JSON filtrado con destinos de categoría `Parques`, iniciando por `id: "1"` (`Letrero "LA PAZ"`). | ✓ | Ejecutado en vivo contra `https://tourlocal.onrender.com/api/destinos?categoria=Parques` (03/12/2026). |
| **P02** | Visualizar detalle de destino | Esther | Consultar `GET /api/destinos/1` en la URL de Render. | HTTP `200` con el objeto completo del destino (`id: 1`, `title`, `price`, `guide`). | HTTP `200 OK`: retorna el objeto completo de `Letrero "LA PAZ"` (`price: "Gratis"`, `category: "Parques"`, `guide.nombre: "Carlos Condori"`). | ✓ | Ejecutado en vivo contra `https://tourlocal.onrender.com/api/destinos/1` (03/12/2026). |
| **P03** | Crear reserva con fecha y horario | Andrea | Iniciar sesión en el celular con el usuario de prueba, abrir un destino, elegir una fecha futura y un horario disponible, ajustar participantes y tocar **Confirmar reserva**. | Se ejecuta `POST /api/reservas` con cabecera `X-User-Id`, responde HTTP `201` y navega a `SuccessScreen` mostrando el código real `TL-xxxx` y estado `confirmada`. | | | |
| **P04** | Consultar historial de reservas | Andrea | Tocar **Ver mis reservas** o abrir la pestaña **Historial** en la app móvil. | Se ejecuta `GET /api/reservas` con `X-User-Id` y se lista la reserva recién creada con etiqueta verde **Confirmada**. | | | |
| **P05** | Verificar persistencia de reservas | Andrea | Reiniciar el servicio de la API en Render (o el backend local) y recargar **Historial** (pull-to-refresh) y la tabla `reservations` en Supabase. | La reserva sigue apareciendo porque los datos persisten en PostgreSQL (Supabase), independientemente del reinicio del servidor. | | | |
| **P06** | Cancelar una reserva | Andrea | En **Historial**, tocar **Cancelar reserva** sobre una reserva futura activa y confirmar en el cuadro `Alert`. | Se ejecuta `DELETE /api/reservas/:id`, responde HTTP `200` actualizando `estado` a `"cancelada"`, la etiqueta cambia a rojo (**Cancelada**) y se oculta el botón de cancelar. | | | |
| **P07** | Consultar categoría inválida (400) | Esther | Consultar `GET /api/destinos?categoria=Invalida` en la URL de Render. | HTTP `400` con JSON `{"error": "Categoría no válida"}`. | HTTP `400 Bad Request`: devuelve `{"error":"Categoría no válida"}`. | ✓ | Ejecutado en vivo contra `https://tourlocal.onrender.com/api/destinos?categoria=Invalida` (03/12/2026). |
| **P08** | Consultar destino inexistente (404) | Esther | Consultar `GET /api/destinos/999` en la URL de Render. | HTTP `404` con JSON `{"error": "Destino no encontrado"}`. | HTTP `404 Not Found`: devuelve `{"error":"Destino no encontrado"}`. | ✓ | Ejecutado en vivo contra `https://tourlocal.onrender.com/api/destinos/999` (03/12/2026). |
| **P09** | Verificar aviso de API no disponible | Andrea | Desactivar conexión a internet en el celular (o apuntar a API apagada) e intentar cargar **Historial** o confirmar una reserva. | La app no se cierra; muestra mensaje de error de conexión y botón **Reintentar** en Historial (o alerta de error en confirmación). | | | |
| **P10** | Instalar y ejecutar APK sin Expo Go | Naomi | Descargar e instalar el archivo `.apk` en Android, cerrar/no abrir Expo Go y abrir **TourLocal** con Wi-Fi y datos móviles. | La aplicación abre de manera independiente y carga destinos, horarios y reservas desde Render. | | | |
| **P11** | Visualizar ubicación del destino en el mapa | Naomi | Abrir el detalle de un destino desde la APK y acceder a la vista/enlace de ubicación en mapa. | Se muestra o abre correctamente la ubicación del destino en La Paz. | | | |
| **P12** | Sincronización de datos entre móvil y web | Todas | Crear una reserva desde el celular con `sofia.martinez@gmail.com`, abrir la versión web con la misma cuenta e ingresar a `/historial`. Luego cancelarla en móvil y recargar la web. | La reserva creada en el celular aparece en **Próximas reservas** en la web; al cancelarla, deja de figurar como próxima y aparece la notificación de **Reserva Cancelada**. | | | |

## Errores encontrados y correcciones

| ID | Hallazgo / Error detectado | Archivo / Componente | Responsable | Estado |
| :--- | :--- | :--- | :--- | :--- |
| **E01** | En la web publicada (`https://tourlocal-1.onrender.com/historial`), recargar con F5 directamente devuelve `404 Not Found` aunque `public/_redirects` existe en el repo. | Render Static Site (regla `/* -> /index.html` Action: `Rewrite` en Dashboard) | Valentina / Esther | Pendiente en panel de Render |