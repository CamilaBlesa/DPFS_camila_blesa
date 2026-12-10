const db = require('../../../database/models');
const { formatMovie, isDbUnavailable, readProductsJson } = require('../../services/catalogService');

const productsApiController = {
  // GET /api/products
  async list(req, res) {
    try {
      let movies;
      const countByCategory = {};

      try {
        const [movieRecords, categoryRecords] = await Promise.all([
          db.Movie.findAll({
            include: ['category', 'editions'],
            order: [['id', 'ASC']],
          }),
          db.Category.findAll({
            include: [{ model: db.Movie, as: 'movies', attributes: ['id'] }],
            order: [['id', 'ASC']],
          }),
        ]);

        for (const cat of categoryRecords) {
          countByCategory[cat.name] = Array.isArray(cat.movies) ? cat.movies.length : 0;
        }
        movies = movieRecords.map(formatMovie);
      } catch (dbErr) {
        if (!isDbUnavailable(dbErr)) throw dbErr;
        movies = readProductsJson().map(formatMovie);
        for (const movie of movies) {
          countByCategory[movie.category] = (countByCategory[movie.category] || 0) + 1;
        }
      }

      const products = movies.map((movie) => ({
        id: movie.id,
        name: movie.name,
        description: movie.description,
        price: movie.price,
        director: movie.director,
        year: movie.year,
        duration: movie.duration,
        rating: movie.rating,
        badge: movie.badge,
        category: movie.category,
        dbRelations: ['category', 'editions'],
        editions: movie.editions,
        detail: `/api/products/${movie.id}`,
      }));

      return res.status(200).json({
        count: products.length,
        countByCategory,
        products,
      });
    } catch (error) {
      return res.status(500).json({ error: 'No se pudo consultar el catálogo de películas en la base de datos.' });
    }
  },

  // GET /api/products/:id
  async detail(req, res) {
    try {
      const id = Number(req.params.id);
      let movie = null;

      try {
        const record = await db.Movie.findByPk(id, { include: ['category', 'editions'] });
        if (record) movie = formatMovie(record);
      } catch (dbErr) {
        if (!isDbUnavailable(dbErr)) throw dbErr;
        const found = readProductsJson().find((p) => p.id === id);
        if (found) movie = formatMovie(found);
      }

      if (!movie) {
        return res.status(404).json({ error: 'Película no encontrada.' });
      }

      return res.status(200).json({
        ...movie,
        imageUrl: movie.image ? `/images/products/${movie.image}` : null,
        relations: {
          category: movie.category,
          editions: movie.editions,
        },
      });
    } catch (error) {
      return res.status(500).json({ error: 'No se pudo consultar el detalle de la película.' });
    }
  },
};

module.exports = productsApiController;
