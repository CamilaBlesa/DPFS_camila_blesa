const fs = require('fs');
const path = require('path');

const productsFilePath = path.join(__dirname, '..', 'data', 'products.json');
const productsImagesDir = path.join(__dirname, '..', '..', 'public', 'images', 'products');

function readProducts() {
  const raw = fs.readFileSync(productsFilePath, 'utf-8');
  return JSON.parse(raw);
}

function writeProducts(products) {
  fs.writeFileSync(productsFilePath, JSON.stringify(products, null, 2), 'utf-8');
}

function normalizeEditions(rawEditions) {
  if (Array.isArray(rawEditions)) return rawEditions;
  if (typeof rawEditions === 'string' && rawEditions.trim()) return [rawEditions.trim()];
  return ['4K Ilimitada (URL permanente)'];
}

function removeImageIfExists(filename) {
  if (!filename) return;
  const targetPath = path.join(productsImagesDir, path.basename(filename));
  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
  }
}

const productsController = {
  // GET /products
  index(req, res) {
    const allProducts = readProducts();
    const activeCategory = (req.query.category || '').trim();
    const searchQuery = (req.query.q || '').trim();

    let movies = allProducts;

    if (activeCategory) {
      movies = movies.filter(
        (m) => (m.category || '').toLowerCase() === activeCategory.toLowerCase()
      );
    }

    if (searchQuery) {
      const term = searchQuery.toLowerCase();
      movies = movies.filter((m) =>
        [m.name, m.category, m.director, m.description]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(term))
      );
    }

    res.render('products/products', {
      pageTitle: 'Catálogo — CamiStar ★',
      activePage: 'products',
      movies,
      activeCategory,
      searchQuery,
    });
  },

  // GET /products/create
  create(req, res) {
    res.render('products/productCreate', {
      pageTitle: 'Publicar película — CamiStar ★',
      activePage: 'create',
    });
  },

  // GET /products/:id
  detail(req, res) {
    const products = readProducts();
    const id = Number(req.params.id);
    const movie = products.find((p) => p.id === id);

    if (!movie) {
      return res.status(404).render('products/notFound', {
        pageTitle: 'Película no encontrada — CamiStar ★',
        activePage: 'products',
      });
    }

    const relatedMovies = products.filter((p) => p.id !== id).slice(0, 4);

    return res.render('products/productDetail', {
      pageTitle: `${movie.name} — CamiStar ★`,
      activePage: 'products',
      movie,
      relatedMovies,
    });
  },

  // POST /products
  store(req, res) {
    const products = readProducts();
    const maxId = products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0);
    const newId = maxId + 1;

    const newMovie = {
      id: newId,
      name: (req.body.name || 'Sin título').trim(),
      description: (req.body.description || '').trim(),
      shortDesc: (req.body.description || '').trim().slice(0, 82),
      image: req.file ? req.file.filename : '',
      category: (req.body.category || 'Comedia').trim(),
      editions: normalizeEditions(req.body.editions),
      price: Number(req.body.price) || 2500,
      director: (req.body.director || 'Equipo CamiStar').trim(),
      year: Number(req.body.year) || 2026,
      duration: (req.body.duration || '110 min').trim(),
      rating: '4.9',
      badge: (req.body.badge || '4K · URL EMAIL').trim(),
      featured: false,
    };

    products.push(newMovie);
    writeProducts(products);

    return res.redirect(`/products/${newId}`);
  },

  // GET /products/:id/edit
  edit(req, res) {
    const products = readProducts();
    const id = Number(req.params.id);
    const movie = products.find((p) => p.id === id);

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
    });
  },

  // PUT /products/:id
  update(req, res) {
    const products = readProducts();
    const id = Number(req.params.id);
    const idx = products.findIndex((p) => p.id === id);

    if (idx === -1) {
      return res.status(404).render('products/notFound', {
        pageTitle: 'Película no encontrada — CamiStar ★',
        activePage: 'products',
      });
    }

    const current = products[idx];
    let imageName = current.image || '';
    if (req.file) {
      removeImageIfExists(current.image);
      imageName = req.file.filename;
    }

    products[idx] = {
      ...current,
      name: (req.body.name || current.name).trim(),
      description: (req.body.description || current.description).trim(),
      shortDesc: (req.body.description || current.description).trim().slice(0, 82),
      image: imageName,
      category: (req.body.category || current.category).trim(),
      editions: normalizeEditions(req.body.editions),
      price: Number(req.body.price) || current.price,
      director: (req.body.director || current.director || 'Equipo CamiStar').trim(),
      year: Number(req.body.year) || current.year || 2026,
      duration: (req.body.duration || current.duration || '110 min').trim(),
      badge: (req.body.badge || current.badge || '4K · URL EMAIL').trim(),
    };

    writeProducts(products);

    return res.redirect(`/products/${id}`);
  },

  // DELETE /products/:id
  destroy(req, res) {
    const products = readProducts();
    const id = Number(req.params.id);
    const target = products.find((p) => p.id === id);

    if (!target) {
      return res.status(404).render('products/notFound', {
        pageTitle: 'Película no encontrada — CamiStar ★',
        activePage: 'products',
      });
    }

    removeImageIfExists(target.image);
    const updated = products.filter((p) => p.id !== id);
    writeProducts(updated);

    return res.redirect('/products');
  },
};

module.exports = productsController;
