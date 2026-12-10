const db = require('../../database/models');
const { formatMovie, isDbUnavailable, readProductsJson } = require('../services/catalogService');

const COUPONS = {
  CAMIPINK10: { code: 'CAMIPINK10', percent: 10 },
  CAMISTAR15: { code: 'CAMISTAR15', percent: 15 },
  PINK15: { code: 'PINK15', percent: 15 },
};

async function findMovieById(id) {
  try {
    const record = await db.Movie.findByPk(id, { include: ['category', 'editions'] });
    return record ? formatMovie(record) : null;
  } catch (dbErr) {
    if (!isDbUnavailable(dbErr)) throw dbErr;
    const found = readProductsJson().find((p) => p.id === id);
    return found ? formatMovie(found) : null;
  }
}

function getCart(req) {
  if (!Array.isArray(req.session.cart)) {
    req.session.cart = [];
  }
  return req.session.cart;
}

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
    const cartItems = getCart(req);
    const coupon = req.session.cartCoupon || null;
    const couponFeedback = req.session.couponFeedback || null;
    const cartNotice = req.session.cartNotice || null;

    delete req.session.couponFeedback;
    delete req.session.cartNotice;

    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discountAmount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;
    const total = Math.max(0, subtotal - discountAmount);

    res.render('products/productCart', {
      pageTitle: 'Tu Carrito — CamiStar ★',
      activePage: 'cart',
      cartItems,
      coupon,
      couponFeedback,
      cartNotice,
      subtotal,
      discountAmount,
      total,
    });
  },

  async addToCart(req, res, next) {
    try {
      const id = Number(req.params.id);
      const movie = await findMovieById(id);
      if (!movie) {
        return res.redirect('/products');
      }

      const cart = getCart(req);
      const chosenEdition =
        (req.body.edition || '').trim() ||
        movie.editions?.[0] ||
        '4K Ilimitada (URL permanente)';
      const itemKey = `${movie.id}__${chosenEdition}`;

      const existing = cart.find((item) => item.key === itemKey);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({
          key: itemKey,
          id: movie.id,
          name: movie.name,
          edition: chosenEdition,
          price: Number(movie.price),
          image: movie.image || '',
          qty: 1,
        });
      }

      req.session.cartNotice = {
        type: 'success',
        text: `Agregamos "${movie.name}" a tu carrito.`,
      };

      return res.redirect('/cart');
    } catch (error) {
      return next(error);
    }
  },

  updateCartQty(req, res) {
    const key = decodeURIComponent(req.params.key || '');
    const delta = Number(req.body.delta) || 0;
    const cart = getCart(req);
    const target = cart.find((item) => item.key === key);

    if (target && delta !== 0) {
      target.qty += delta;
      if (target.qty <= 0) {
        req.session.cart = cart.filter((item) => item.key !== key);
      }
    }

    return res.redirect('/cart');
  },

  removeFromCart(req, res) {
    const key = decodeURIComponent(req.params.key || '');
    const cart = getCart(req);
    const target = cart.find((item) => item.key === key);

    req.session.cart = cart.filter((item) => item.key !== key);
    if (target) {
      req.session.cartNotice = {
        type: 'info',
        text: `Eliminamos "${target.name}" del carrito.`,
      };
    }

    return res.redirect('/cart');
  },

  applyCoupon(req, res) {
    const rawCode = (req.body.coupon || '').trim().toUpperCase();

    if (!rawCode) {
      req.session.cartCoupon = null;
      req.session.couponFeedback = {
        type: 'error',
        text: 'Ingresá un código de cupón (ej: CAMIPINK10).',
      };
      return res.redirect('/cart');
    }

    const matched = COUPONS[rawCode] || { code: rawCode, percent: 10 };
    req.session.cartCoupon = matched;
    req.session.couponFeedback = {
      type: 'success',
      text: `Cupón ${matched.code} aplicado con éxito (-${matched.percent}% OFF).`,
    };

    return res.redirect('/cart');
  },

  checkout(req, res) {
    const deliveryEmail = (req.body.deliveryEmail || '').trim();
    const cart = getCart(req);

    if (!cart.length) {
      req.session.cartNotice = {
        type: 'error',
        text: 'Tu carrito está vacío. Agregá una película antes de finalizar.',
      };
      return res.redirect('/cart');
    }

    req.session.cart = [];
    req.session.cartCoupon = null;
    req.session.cartNotice = {
      type: 'success',
      text: `¡Compra confirmada! Enviamos las URLs privadas de tus películas a ${deliveryEmail || 'tu correo'}.`,
    };

    return res.redirect('/cart');
  },
};

module.exports = mainController;
