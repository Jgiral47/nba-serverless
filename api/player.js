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

  try {
    const { name } = req.query;

    if (!name) {
      return res.status(400).json({ error: 'Se requiere el nombre del jugador' });
    }

    const { db } = await connectToDatabase();
    const collection = db.collection('players');

    // temporadas por jugador.
    const playerSeasons = await collection
      .find({ player_name: { $regex: `^${name}$`, $options: 'i' } })
      .sort({ season: 1 })
      .toArray();

    if (playerSeasons.length === 0) {
      return res.status(404).json({ error: 'Jugador no encontrado' });
    }

    return res.status(200).json({
      player_name: playerSeasons[0].player_name,
      seasons: playerSeasons
    });

  } catch (error) {
    console.error('Error en los detalles del jugador:', error);
    return res.status(500).json({
      error: 'No se pudo obtener la información del jugador',
      details: error.message
    });
  }
};
