# NBA Stats — Serverless Platform

Aplicación web serverless que carga y visualiza estadísticas de jugadores NBA (1996–2023)
usando **MongoDB Atlas**, **Vercel Serverless Functions** y **Angular 21**.

---

## Arquitectura Serverless

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENTE (Browser)                     │
│              Angular 21 SPA — Vercel CDN                │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP Requests
         ┌─────────────▼──────────────┐
         │   VERCEL SERVERLESS FUNCTIONS  │
         │   (Equivalente a AWS Lambda)   │
         │                                │
         │  POST /api/upload              │
         │  GET  /api/players             │
         │  GET  /api/player              │
         │  GET  /api/stats               │
         └─────────────┬──────────────────┘
                       │ MongoDB Driver
         ┌─────────────▼──────────────┐
         │     MONGODB ATLAS M0       │
         │     (Serverless DB)        │
         │   Database: nba_db         │
         │   Collection: players      │
         │   12,844 registros         │
         └────────────────────────────┘
```

### ¿Por qué Serverless?
- **Sin servidor propio**: Vercel aprovisiona y escala las funciones automáticamente
- **Pago por uso**: Las funciones solo se ejecutan cuando hay peticiones
- **MongoDB Atlas M0**: Base de datos gestionada en la nube sin administración de servidor
- **Alta disponibilidad**: Vercel CDN global, MongoDB replicado

---

## Estructura del Proyecto

```
nba-serverless/
├── api/                          # Vercel Serverless Functions (Node.js)
│   ├── _db.js                    # Módulo de conexión MongoDB (compartido)
│   ├── upload.js                 # POST /api/upload — Carga CSV a MongoDB
│   ├── players.js                # GET  /api/players — Lista con paginación y filtros
│   ├── player.js                 # GET  /api/player  — Búsqueda por nombre
│   └── stats.js                  # GET  /api/stats   — Estadísticas para dashboard
├── frontend/                     # Angular 21 Application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   │   ├── upload/       # Módulo de carga de CSV
│   │   │   │   ├── dashboard/    # Dashboard con gráficas (Chart.js)
│   │   │   │   └── players/      # Tabla con paginación y búsqueda
│   │   │   ├── services/
│   │   │   │   └── nba.service.ts # Servicio HTTP para la API
│   │   │   ├── app.component.ts  # Shell con navbar
│   │   │   ├── app.routes.ts     # Lazy-loaded routes
│   │   │   └── app.config.ts     # Providers Angular
│   │   ├── environments/         # Config dev/prod
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── styles.css
│   ├── angular.json
│   ├── package.json
│   ├── proxy.conf.json           # Proxy para desarrollo local
│   └── tsconfig.json
├── server.js                     # Express local (simula Vercel Functions)
├── vercel.json                   # Configuración de deploy Vercel
├── package.json
├── .env                          # Variables de entorno (NO subir a Git)
└── .gitignore
```

---

## Instalación y Ejecución Local

### Prerrequisitos
- Node.js 18+
- npm 9+
- Angular CLI 21+: `npm install -g @angular/cli`

### 1. Instalar dependencias

```bash
# En la raíz del proyecto
npm install

# En el frontend
cd frontend
npm install
cd ..
```

### 2. Configurar variables de entorno

El archivo `.env` ya está configurado con la URI de MongoDB Atlas:
```
MONGODB_URI=mongodb+srv://db_user*****:PW****@nba-cluster.e1egbyk.mongodb.net/nba_db
```

### 3. Ejecutar en desarrollo (2 terminales)

**Terminal 1 — API Serverless:**
```bash
node server.js
# API running at http://localhost:3000
# Se debes correr desde la raíz del proyecto
```

**Terminal 2 — Frontend Angular:**
```bash
cd frontend
ng serve
# App running at http://localhost:4200
```

### 4. Cargar los datos

1. Abrir http://localhost:4200
2. Ir a **"Upload Data"**
3. Seleccionar el archivo `all_seasons.csv` (Kaggle NBA Players)
4. Clic en **"Upload to MongoDB Atlas"**
5. Esperar confirmación: *"Successfully loaded 12,844 NBA player records"*

---

## Deploy en Vercel (Producción)

### 1. Instalar Vercel CLI
```bash
npm install -g vercel
```

### 2. Build del frontend
```bash
cd frontend
ng build --configuration production
cd ..
```

### 3. Deploy
```bash
vercel --prod
```

### 4. Configurar variable de entorno en Vercel Dashboard
- Ir a tu proyecto en vercel.com → Settings → Environment Variables
- Agregar: `MONGODB_URI` = tu connection string de MongoDB Atlas

---

##  Dataset

- **Fuente**: [Kaggle — NBA Players Data](https://www.kaggle.com/datasets/justinas/nba-players-data)
- **Archivo**: `all_seasons.csv`
- **Registros**: 12,844 jugadores-temporada
- **Período**: 1996-97 a 2022-23
- **Columnas**: player_name, team_abbreviation, age, player_height, player_weight, college, country, draft_year, draft_round, draft_number, gp, pts, reb, ast, net_rating, oreb_pct, dreb_pct, usg_pct, ts_pct, ast_pct, season

---

## API Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/upload` | Carga array de jugadores a MongoDB |
| GET | `/api/players` | Lista jugadores con paginación y filtros |
| GET | `/api/player?name=LeBron` | Busca todas las temporadas de un jugador |
| GET | `/api/stats` | Estadísticas agregadas para el dashboard |

### Parámetros de `/api/players`
| Param | Tipo | Descripción |
|-------|------|-------------|
| `page` | number | Número de página (default: 1) |
| `limit` | number | Registros por página (default: 20) |
| `search` | string | Buscar por nombre de jugador |
| `season` | string | Filtrar por temporada (ej: "2022-23") |
| `team` | string | Filtrar por equipo (ej: "LAL") |

---

## Stack Tecnológico

| Capa | Tecnología | Rol |
|------|-----------|-----|
| Frontend | Angular 21 (Standalone Components) | SPA — UI y lógica de presentación |
| Gráficas | Chart.js 4 | Visualización de estadísticas |
| Serverless Functions | Vercel Functions (Node.js 18+) | Backend sin servidor |
| Base de Datos | MongoDB Atlas M0 | Almacenamiento serverless en la nube |
| Driver BD | mongodb 6.x | Conexión a Atlas desde las functions |
| Deploy | Vercel | Hosting CDN + Functions |

---

