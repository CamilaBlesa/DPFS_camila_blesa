const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const db = require('../../database/models');
const {
  formatMovie,
  normalizeEditionNames,
  resolveCategoryId,
  syncMovieEditions,
  isDbUnavailable,
  readProductsJson,
  writeProductsJson,
} = require('../services/catalogService');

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

function filterJsonMovies(list, activeCategory, searchQuery) {
  let result = list.map(formatMovie);
  if (activeCategory) {
    result = result.filter((m) => m.category.toLowerCase() === activeCategory.toLowerCase());
  }
  if (searchQuery) {
    const term = searchQuery.toLowerCase();
    result = result.filter((m) =>
      [m.name, m.category, m.director, m.description]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(term))
    );
  }
  return result;
}

const productsController = {
  // GET /products
  async index(req, res, next) {
    try {
      const activeCategory = (req.query.category || '').trim();
      const searchQuery = (req.query.q || '').trim();
      let movies;

      try {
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
        movies = records.map(formatMovie);
      } catch (dbErr) {
        if (!isDbUnavailable(dbErr)) throw dbErr;
        movies = filterJsonMovies(readProductsJson(), activeCategory, searchQuery);
      }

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
      let movie = null;
      let relatedMovies = [];

      try {
        const record = await db.Movie.findByPk(id, { include: ['category', 'editions'] });
        if (record) {
          movie = formatMovie(record);
          const relatedRecords = await db.Movie.findAll({
            where: { id: { [Op.ne]: id } },
            include: ['category', 'editions'],
            limit: 4,
            order: [['id', 'ASC']],
          });
          relatedMovies = relatedRecords.map(formatMovie);
        }
      } catch (dbErr) {
        if (!isDbUnavailable(dbErr)) throw dbErr;
        const all = readProductsJson();
        const found = all.find((p) => p.id === id);
        if (found) {
          movie = formatMovie(found);
          relatedMovies = all.filter((p) => p.id !== id).slice(0, 4).map(formatMovie);
        }
      }

      if (!movie) {
        return res.status(404).render('products/notFound', {
          pageTitle: 'Película no encontrada — CamiStar ★',
          activePage: 'products',
        });
      }

      return res.render('products/productDetail', {
        pageTitle: `${movie.name} — CamiStar ★`,
        activePage: 'products',
        movie,
        relatedMovies,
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

      try {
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
      } catch (dbErr) {
        if (!isDbUnavailable(dbErr)) throw dbErr;
        const all = readProductsJson();
        const maxId = all.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0);
        const created = {
          id: maxId + 1,
          name: (req.body.name || 'Sin título').trim(),
          description,
          shortDesc: description.slice(0, 82),
          image: req.file ? req.file.filename : '',
          category: (req.body.category || 'Comedia').trim(),
          editions: normalizeEditionNames(req.body.editions),
          price: Number(req.body.price) || 2500,
          director: (req.body.director || 'Equipo CamiStar').trim(),
          year: Number(req.body.year) || 2026,
          duration: (req.body.duration || '110 min').trim(),
          rating: '4.9',
          badge: (req.body.badge || '4K · URL EMAIL').trim(),
          featured: false,
        };
        all.push(created);
        writeProductsJson(all);
        return res.redirect(`/products/${created.id}`);
      }
    } catch (error) {
      cleanupUploadedFile(req.file);
      return next(error);
    }
  },

  // GET /products/:id/edit
  async edit(req, res, next) {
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
        return res.status(404).render('products/notFound', {
          pageTitle: 'Película no encontrada — CamiStar ★',
          activePage: 'products',
        });
      }

      return res.render('products/productEdit', {
        pageTitle: `Editar ${movie.name} — CamiStar ★`,
        activePage: 'products',
        movie,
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
      const result = validationResult(req);

      try {
        const movie = await db.Movie.findByPk(id, { include: ['category', 'editions'] });
        if (!movie) {
          cleanupUploadedFile(req.file);
          return res.status(404).render('products/notFound', {
            pageTitle: 'Película no encontrada — CamiStar ★',
            activePage: 'products',
          });
        }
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
      } catch (dbErr) {
        if (!isDbUnavailable(dbErr)) throw dbErr;
        const all = readProductsJson();
        const idx = all.findIndex((p) => p.id === id);
        if (idx === -1) {
          cleanupUploadedFile(req.file);
          return res.status(404).render('products/notFound', {
            pageTitle: 'Película no encontrada — CamiStar ★',
            activePage: 'products',
          });
        }
        if (!result.isEmpty()) {
          cleanupUploadedFile(req.file);
          return res.status(400).render('products/productEdit', {
            pageTitle: `Editar ${all[idx].name} — CamiStar ★`,
            activePage: 'products',
            movie: { ...formatMovie(all[idx]), ...req.body, id },
            errors: result.mapped(),
          });
        }
        let imageName = all[idx].image || '';
        if (req.file) {
          removeImageIfExists(all[idx].image);
          imageName = req.file.filename;
        }
        const description = (req.body.description || all[idx].description).trim();
        all[idx] = {
          ...all[idx],
          name: (req.body.name || all[idx].name).trim(),
          description,
          shortDesc: description.slice(0, 82),
          image: imageName,
          category: (req.body.category || all[idx].category).trim(),
          editions: normalizeEditionNames(req.body.editions),
          price: Number(req.body.price) || all[idx].price,
          director: (req.body.director || all[idx].director || 'Equipo CamiStar').trim(),
          year: Number(req.body.year) || all[idx].year || 2026,
          duration: (req.body.duration || all[idx].duration || '110 min').trim(),
          badge: (req.body.badge || all[idx].badge || '4K · URL EMAIL').trim(),
        };
        writeProductsJson(all);
        return res.redirect(`/products/${id}`);
      }
    } catch (error) {
      cleanupUploadedFile(req.file);
      return next(error);
    }
  },

  // DELETE /products/:id
  async destroy(req, res, next) {
    try {
      const id = Number(req.params.id);

      try {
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
      } catch (dbErr) {
        if (!isDbUnavailable(dbErr)) throw dbErr;
        const all = readProductsJson();
        const target = all.find((p) => p.id === id);
        if (!target) {
          return res.status(404).render('products/notFound', {
            pageTitle: 'Película no encontrada — CamiStar ★',
            activePage: 'products',
          });
        }
        removeImageIfExists(target.image);
        writeProductsJson(all.filter((p) => p.id !== id));
        return res.redirect('/products');
      }
    } catch (error) {
      return next(error);
    }
  },
};

module.exports = productsController;
