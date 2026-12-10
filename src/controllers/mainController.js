const db = require('../../database/models');
const { formatMovie, isDbUnavailable, readProductsJson } = require('../services/catalogService');

const mainController = {
  async home(req, res, next) {
    try {
      let products;
      try {
        const records = await db.Movie.findAll({
          include: ['category', 'editions'],
          order: [['id', 'ASC']],
        });
        products = records.map(formatMovie);
      } catch (dbErr) {
        if (!isDbUnavailable(dbErr)) throw dbErr;
        products = readProductsJson().map(formatMovie);
      }

      const heroMovie = products.find((p) => p.featured) || products[0] || null;
      const featuredMovies = products.filter((p) => p.featured).slice(0, 4);
      const recommendedMovies = products.filter((p) => !p.featured).slice(0, 4);

      return res.render('products/index', {
        pageTitle: 'CamiStar ★ — Películas Online por Email',
        activePage: 'home',
        heroMovie,
        featuredMovies: featuredMovies.length ? featuredMovies : products.slice(0, 4),
        recommendedMovies: recommendedMovies.length ? recommendedMovies : products.slice(4, 8),
        totalCount: products.length,
      });
    } catch (error) {
      return next(error);
    }
  },

  cart(req, res) {
    res.render('products/productCart', {
      pageTitle: 'Tu Carrito — CamiStar ★',
      activePage: 'cart',
    });
  },
};

module.exports = mainController;
