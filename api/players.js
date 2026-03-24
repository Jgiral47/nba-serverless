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

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      season = '',
      team = ''
    } = req.query;

    const { db } = await connectToDatabase();
    const collection = db.collection('players');

    // Filtros dinámicos
    const filter = {};

    if (search) {
      filter.player_name = { $regex: search, $options: 'i' };
    }
    if (season) {
      filter.season = season;
    }
    if (team) {
      filter.team_abbreviation = team;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await collection.countDocuments(filter);

    const players = await collection
      .find(filter)
      .sort({ pts: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .toArray();

    return res.status(200).json({
      players,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });

  } catch (error) {
    console.error('Error al obtener los jugadores:', error);
    return res.status(500).json({
      error: 'No se pudieron obtener los jugadores',
      details: error.message
    });
  }
};
