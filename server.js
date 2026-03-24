// Cargar el archivo .env para desarrollo local
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const uploadHandler = require('./api/upload');
const playersHandler = require('./api/players');
const playerHandler = require('./api/player');
const statsHandler = require('./api/stats');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Asignar rutas de API a manejadores de funciones sin servidor
app.all('/api/upload', uploadHandler);
app.all('/api/players', playersHandler);
app.all('/api/player', playerHandler);
app.all('/api/stats', statsHandler);

app.listen(PORT, () => {
  console.log(`\n NBA Serverless API running at http://localhost:${PORT}`);
  console.log(`   /api/upload   → POST: Load CSV data to MongoDB`);
  console.log(`   /api/players  → GET:  List players with pagination`);
  console.log(`   /api/player   → GET:  Search player by name`);
  console.log(`   /api/stats    → GET:  Dashboard statistics\n`);
});
