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
    const { db } = await connectToDatabase();
    const collection = db.collection('players');

    // Los 10 máximos encestadores de todos los tiempos (mejor temporada)
    const topScorers = await collection
      .find({})
      .sort({ pts: -1 })
      .limit(10)
      .project({ player_name: 1, pts: 1, team_abbreviation: 1, season: 1 })
      .toArray();

    // Estadísticas promedio por temporada
    const statsBySeason = await collection.aggregate([
      {
        $group: {
          _id: '$season',
          avg_pts: { $avg: { $toDouble: '$pts' } },
          avg_reb: { $avg: { $toDouble: '$reb' } },
          avg_ast: { $avg: { $toDouble: '$ast' } },
          total_players: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]).toArray();

    // Mejores equipos por promedio de puntos
    const topTeams = await collection.aggregate([
      {
        $group: {
          _id: '$team_abbreviation',
          avg_pts: { $avg: { $toDouble: '$pts' } },
          total_players: { $sum: 1 }
        }
      },
      { $sort: { avg_pts: -1 } },
      { $limit: 10 }
    ]).toArray();

    // Jugadores por país
    const byCountry = await collection.aggregate([
      {
        $group: {
          _id: '$country',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]).toArray();

    // Estadísticas totales
    const totalRecords = await collection.countDocuments();
    const totalSeasons = await collection.distinct('season');
    const totalTeams = await collection.distinct('team_abbreviation');

    return res.status(200).json({
      summary: {
        totalRecords,
        totalSeasons: totalSeasons.length,
        totalTeams: totalTeams.length,
        seasonsRange: `${totalSeasons[0]} - ${totalSeasons[totalSeasons.length - 1]}`
      },
      topScorers,
      statsBySeason,
      topTeams,
      byCountry
    });

  } catch (error) {
    console.error('Error en las estadísticas:', error);
    return res.status(500).json({
      error: 'No se pudieron obtener las estadísticas',
      details: error.message
    });
  }
};
