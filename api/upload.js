const { connectToDatabase } = require('./_db');

const setCorsHeaders = (res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
};

module.exports = async (req, res) => {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const { players, isFirstChunk } = req.body;
    
    if (!players || !Array.isArray(players) || players.length === 0) {
      return res.status(400).json({ error: 'No se proporcionaron datos de los jugadores.' });
    }

    // Limpiar documentos: quitar campos undefined y convertir tipos
    const cleanPlayers = players.map(p => ({
      player_name:       String(p.player_name || ''),
      team_abbreviation: String(p.team_abbreviation || ''),
      age:               parseFloat(p.age) || 0,
      player_height:     parseFloat(p.player_height) || 0,
      player_weight:     parseFloat(p.player_weight) || 0,
      college:           String(p.college || ''),
      country:           String(p.country || ''),
      draft_year:        parseFloat(p.draft_year) || 0,
      draft_round:       parseFloat(p.draft_round) || 0,
      draft_number:      parseFloat(p.draft_number) || 0,
      gp:                parseFloat(p.gp) || 0,
      pts:               parseFloat(p.pts) || 0,
      reb:               parseFloat(p.reb) || 0,
      ast:               parseFloat(p.ast) || 0,
      net_rating:        parseFloat(p.net_rating) || 0,
      oreb_pct:          parseFloat(p.oreb_pct) || 0,
      dreb_pct:          parseFloat(p.dreb_pct) || 0,
      usg_pct:           parseFloat(p.usg_pct) || 0,
      ts_pct:            parseFloat(p.ts_pct) || 0,
      ast_pct:           parseFloat(p.ast_pct) || 0,
      season:            String(p.season || ''),
    })).filter(p => p.player_name !== '' && p.season !== '');

    const { db } = await connectToDatabase();
    const collection = db.collection('players');

    if (isFirstChunk) {
      await collection.drop().catch(() => {});
      await collection.createIndex({ player_name: 1 });
      await collection.createIndex({ season: 1 });
      await collection.createIndex({ team_abbreviation: 1 });
    }

    const result = await collection.insertMany(cleanPlayers, { ordered: false });

    return res.status(200).json({
      success: true,
      message: `Se cargaron exitosamente ${result.insertedCount} registros`,
      total: result.insertedCount
    });

  } catch (error) {
    console.error('Error en la carga:', error);
    return res.status(500).json({
      error: 'Error al cargar los datos',
      details: error.message
    });
  }
};