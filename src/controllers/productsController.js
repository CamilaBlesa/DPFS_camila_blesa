const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const db = require('../../database/models');
const { formatMovie, resolveCategoryId, syncMovieEditions } = require('../services/catalogService');

const productsImagesDir = path.join(__dirname, '..', '..', 'public', 'images', 'products');

function removeImageIfExists(filename) {
  if (!filename) return;
  const targetPath = path.join(productsImagesDir, path.basename(filename));
  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
  }
}

function cleanupUploadedFile(file) {
  if (file?.path && fs.existsSync(file.path)) {
    fs.unlinkSync(file.path);
  }
}

const productsController = {
  // GET /products
  async index(req, res, next) {
    try {
      const activeCategory = (req.query.category || '').trim();
      const searchQuery = (req.query.q || '').trim();

      const where = {};
      if (searchQuery) {
        where[Op.or] = [
          { name: { [Op.like]: `%${searchQuery}%` } },
          { director: { [Op.like]: `%${searchQuery}%` } },
          { description: { [Op.like]: `%${searchQuery}%` } },
        ];
      }

      const categoryFilter = activeCategory ? { name: activeCategory } : undefined;

      const records = await db.Movie.findAll({
        where,
        include: [
          {
            model: db.Category,
            as: 'category',
            ...(categoryFilter ? { where: categoryFilter } : {}),
          },
          { model: db.Edition, as: 'editions' },
        ],
        order: [['id', 'ASC']],
      });

      const movies = records.map(formatMovie);

      return res.render('products/products', {
        pageTitle: 'Catálogo — CamiStar ★',
        activePage: 'products',
        movies,
        activeCategory,
        searchQuery,
      });
    } catch (error) {
      return next(error);
    }
  },

  // GET /products/create
  create(req, res) {
    res.render('products/productCreate', {
      pageTitle: 'Publicar película — CamiStar ★',
      activePage: 'create',
      errors: {},
      oldData: {},
    });
  },

  // GET /products/:id
  async detail(req, res, next) {
    try {
      const id = Number(req.params.id);
      const record = await db.Movie.findByPk(id, {
        include: ['category', 'editions'],
      });

      if (!record) {
        return res.status(404).render('products/notFound', {
          pageTitle: 'Película no encontrada — CamiStar ★',
          activePage: 'products',
        });
      }

      const relatedRecords = await db.Movie.findAll({
        where: { id: { [Op.ne]: id } },
        include: ['category', 'editions'],
        limit: 4,
        order: [['id', 'ASC']],
      });

      return res.render('products/productDetail', {
        pageTitle: `${record.name} — CamiStar ★`,
        activePage: 'products',
        movie: formatMovie(record),
        relatedMovies: relatedRecords.map(formatMovie),
      });
    } catch (error) {
      return next(error);
    }
  },

  // POST /products
  async store(req, res, next) {
    try {
      const result = validationResult(req);
      if (!result.isEmpty()) {
        cleanupUploadedFile(req.file);
        return res.status(400).render('products/productCreate', {
          pageTitle: 'Publicar película — CamiStar ★',
          activePage: 'create',
          errors: result.mapped(),
          oldData: req.body,
        });
      }

      const description = (req.body.description || '').trim();
      const categoryId = await resolveCategoryId(req.body.category);

      const newMovie = await db.Movie.create({
        name: (req.body.name || 'Sin título').trim(),
        description,
        shortDesc: description.slice(0, 82),
        image: req.file ? req.file.filename : '',
        price: Number(req.body.price) || 2500,
        director: (req.body.director || 'Equipo CamiStar').trim(),
        year: Number(req.body.year) || 2026,
        duration: (req.body.duration || '110 min').trim(),
        rating: 4.9,
        badge: (req.body.badge || '4K · URL EMAIL').trim(),
        featured: false,
        categoryId,
      });

      await syncMovieEditions(newMovie, req.body.editions);
      return res.redirect(`/products/${newMovie.id}`);
    } catch (error) {
      cleanupUploadedFile(req.file);
      return next(error);
    }
  },

  // GET /products/:id/edit
  async edit(req, res, next) {
    try {
      const id = Number(req.params.id);
      const record = await db.Movie.findByPk(id, {
        include: ['category', 'editions'],
      });

      if (!record) {
        return res.status(404).render('products/notFound', {
          pageTitle: 'Película no encontrada — CamiStar ★',
          activePage: 'products',
        });
      }

      return res.render('products/productEdit', {
        pageTitle: `Editar ${record.name} — CamiStar ★`,
        activePage: 'products',
        movie: formatMovie(record),
        errors: {},
      });
    } catch (error) {
      return next(error);
    }
  },

  // PUT /products/:id
  async update(req, res, next) {
    try {
      const id = Number(req.params.id);
      const movie = await db.Movie.findByPk(id, {
        include: ['category', 'editions'],
      });

      if (!movie) {
        cleanupUploadedFile(req.file);
        return res.status(404).render('products/notFound', {
          pageTitle: 'Película no encontrada — CamiStar ★',
          activePage: 'products',
        });
      }

      const result = validationResult(req);
      if (!result.isEmpty()) {
        cleanupUploadedFile(req.file);
        const formatted = formatMovie(movie);
        return res.status(400).render('products/productEdit', {
          pageTitle: `Editar ${formatted.name} — CamiStar ★`,
          activePage: 'products',
          movie: { ...formatted, ...req.body, id },
          errors: result.mapped(),
        });
      }

      let imageName = movie.image || '';
      if (req.file) {
        removeImageIfExists(movie.image);
        imageName = req.file.filename;
      }

      const description = (req.body.description || movie.description).trim();
      const categoryId = await resolveCategoryId(req.body.category);

      await movie.update({
        name: (req.body.name || movie.name).trim(),
        description,
        shortDesc: description.slice(0, 82),
        image: imageName,
        price: Number(req.body.price) || movie.price,
        director: (req.body.director || movie.director || 'Equipo CamiStar').trim(),
        year: Number(req.body.year) || movie.year || 2026,
        duration: (req.body.duration || movie.duration || '110 min').trim(),
        badge: (req.body.badge || movie.badge || '4K · URL EMAIL').trim(),
        categoryId,
      });

      await syncMovieEditions(movie, req.body.editions);
      return res.redirect(`/products/${movie.id}`);
    } catch (error) {
      cleanupUploadedFile(req.file);
      return next(error);
    }
  },

  // DELETE /products/:id
  async destroy(req, res, next) {
    try {
      const id = Number(req.params.id);
      const movie = await db.Movie.findByPk(id);

      if (!movie) {
        return res.status(404).render('products/notFound', {
          pageTitle: 'Película no encontrada — CamiStar ★',
          activePage: 'products',
        });
      }

      removeImageIfExists(movie.image);
      await movie.setEditions([]);
      await movie.destroy();

      return res.redirect('/products');
    } catch (error) {
      return next(error);
    }
  },
};

module.exports = productsController;
