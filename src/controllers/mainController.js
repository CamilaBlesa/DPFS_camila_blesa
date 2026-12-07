const fs = require('fs');
const path = require('path');

const productsFilePath = path.join(__dirname, '..', 'data', 'products.json');

function getProducts() {
  const raw = fs.readFileSync(productsFilePath, 'utf-8');
  return JSON.parse(raw);
}

const mainController = {
  home(req, res) {
    const products = getProducts();
    const heroMovie = products.find((p) => p.featured) || products[0] || null;
    const featuredMovies = products.filter((p) => p.featured).slice(0, 4);
    const recommendedMovies = products.filter((p) => !p.featured).slice(0, 4);

    res.render('products/index', {
      pageTitle: 'CamiStar ★ — Películas Online por Email',
      activePage: 'home',
      heroMovie,
      featuredMovies: featuredMovies.length ? featuredMovies : products.slice(0, 4),
      recommendedMovies: recommendedMovies.length ? recommendedMovies : products.slice(4, 8),
      totalCount: products.length,
    });
  },

  cart(req, res) {
    res.render('products/productCart', {
      pageTitle: 'Tu Carrito — CamiStar ★',
      activePage: 'cart',
    });
  },
};

module.exports = mainController;
