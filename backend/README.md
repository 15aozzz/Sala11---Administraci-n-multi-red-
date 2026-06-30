# Backend - Sistema de Análisis de Redes Sociales (Hackathon)

Este es el backend para la plataforma de análisis de canales de YouTube (y preparado para otras redes sociales). Está construido con **NestJS**, utiliza **Prisma** como ORM y **SQLite** como base de datos de desarrollo.

Su propósito principal es gestionar canales de YouTube, extraer métricas de la API oficial (YouTube Data API v3) de forma eficiente y guardar *snapshots* diarios (capturas de estado) del canal y sus videos para poder generar analíticas e históricos de crecimiento y *engagement*.

## 🚀 Tecnologías Principales

- **[NestJS](https://nestjs.com/)** (v11) - Framework para aplicaciones backend escalables en Node.js.
- **[Prisma](https://www.prisma.io/)** - ORM moderno para interactuar con la base de datos de forma tipada.
- **SQLite** - Base de datos ligera usada en este entorno de desarrollo (archivo `dev.db`).
- **Axios** - Para peticiones HTTP hacia la API de YouTube.
- **@nestjs/schedule** - Para la ejecución de tareas programadas (Cron jobs).

## 📂 Arquitectura de Módulos

El código fuente (`src/`) está dividido en módulos siguiendo la arquitectura recomendada por NestJS:

- **`channels`**: Gestiona el CRUD de los canales registrados en la base de datos y orquesta la actualización de sus datos a través de conectores sociales.
- **`youtube`**: Conector específico que implementa la interfaz `SocialNetworkConnector`. Es responsable de comunicarse con la API de YouTube, mapear y normalizar los datos de los canales y sus últimos 50 videos.
- **`analytics`**: Módulo encargado de consultar los *snapshots* (históricos) para proveer métricas, tendencias de crecimiento y cálculos de *engagement* al frontend.
- **`cron`**: Contiene la lógica automatizada que se ejecuta todos los días a la medianoche (`@Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)`). Este job itera sobre todos los canales registrados y guarda un nuevo *snapshot* diario de sus estadísticas para formar las gráficas históricas.

## 📊 Estructura de la Base de Datos (Prisma)

El esquema de Prisma (`prisma/schema.prisma`) maneja un registro histórico estructurado:

- **`Canal`**: Entidad principal. Representa un canal de YouTube (o de otra plataforma en el futuro).
- **`CanalSnapshot`**: Captura diaria de estadísticas generales del canal (suscriptores, vistas totales, cantidad de videos).
- **`Video`**: Representa un video específico subido por el canal. Guarda información constante como título, duración, si es un *Short* y la fecha de publicación.
- **`VideoSnapshot`**: Captura diaria del rendimiento de ese video específico (vistas, likes, comentarios, engagement).

## ⚙️ Configuración y Variables de Entorno

Debes tener un archivo `.env` en la raíz de la carpeta `backend` con el siguiente contenido mínimo:

```env
# URL de conexión para Prisma a la base de datos SQLite
DATABASE_URL="file:./dev.db"

# Clave de la API de YouTube Data v3 (Obligatorio)
YOUTUBE_API_KEY="TU_API_KEY_AQUI"

# Puerto en el que correrá el servidor (Opcional, por defecto 3000)
PORT=3000
```

## 🛠️ Instalación y Ejecución

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Generar el cliente de Prisma y aplicar migraciones:**
   ```bash
   npx prisma generate
   npx prisma db push
   ```
   *(También puedes usar `npx prisma migrate dev` para crear una nueva migración estructural).*

3. **Ejecutar el servidor:**
   ```bash
   # Modo desarrollo normal
   npm run start

   # Modo desarrollo con recarga automática (watch mode)
   npm run start:dev
   ```

El servidor estará escuchando por defecto en `http://localhost:3000`. Todas las rutas tienen el prefijo `/api` (Ej: `http://localhost:3000/api/channels`).

## 🔄 Ejecución manual del Cron Job

El sistema actualizará las estadísticas automáticamente cada noche. Sin embargo, para fines de prueba o actualización forzada, puedes invocar la ejecución del job en segundo plano mediante un endpoint.

Puedes hacer una petición GET a la siguiente ruta desde tu navegador, Postman o frontend:
```bash
curl http://localhost:3000/api/cron/trigger
```
Esto lanzará el proceso asíncrono sin bloquear la respuesta. El servidor irá imprimiendo por consola el progreso de la actualización canal por canal.

## 💡 Eficiencia de la API de YouTube

El conector de YouTube (`youtube.service.ts`) está optimizado para consumir **solo 3 unidades de cuota** por cada actualización de canal:
1. `GET /channels` (Información del canal) = 1 unidad
2. `GET /playlistItems` (IDs de los últimos 50 videos) = 1 unidad
3. `GET /videos` (Estadísticas completas de esos 50 videos en lote) = 1 unidad

Con el límite gratuito diario de 10,000 unidades de la API de Google, este backend puede mantener actualizados diariamente a más de 3,300 canales sin ningún costo adicional.
