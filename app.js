require('dotenv').config();
const path = require('path');
const express = require('express');
const methodOverride = require('method-override');
const session = require('express-session');
const cookieParser = require('cookie-parser');

const userLoggedMiddleware = require('./src/middlewares/userLoggedMiddleware');
const mainRoutes = require('./src/routes/main');
const productsRoutes = require('./src/routes/products');
const usersRoutes = require('./src/routes/users');

const app = express();
const PORT = process.env.PORT || 3000;

// View engine setup (EJS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src', 'views'));

// Middlewares
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(cookieParser());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'camistar-pink-secret-2026',
    resave: false,
    saveUninitialized: false,
  })
);
app.use(userLoggedMiddleware);

// Routes
app.use('/', mainRoutes);
app.use('/products', productsRoutes);
app.use('/users', usersRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).render('products/notFound', {
    pageTitle: 'Página no encontrada — CamiStar ★',
    activePage: '',
  });
});

// Error handler (ej. si MySQL está detenido o falta configurar .env)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('products/notFound', {
    pageTitle: 'Error de servidor — CamiStar ★',
    activePage: '',
  });
});

app.listen(PORT, () => {
  console.log(`CamiStar ★ corriendo en http://localhost:${PORT}`);
});
