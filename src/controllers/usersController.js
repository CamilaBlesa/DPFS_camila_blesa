const bcrypt = require('bcryptjs');
const User = require('../models/User');

const usersController = {
  // GET /users/login
  login(req, res) {
    res.render('users/login', {
      pageTitle: 'Iniciar sesión — CamiStar ★',
      activePage: 'login',
      errors: {},
      oldData: {},
      registeredOk: req.query.registered === '1',
    });
  },

  // POST /users/login
  processLogin(req, res) {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';
    const userToLogin = User.findByField('email', email);

    if (!userToLogin) {
      return res.status(400).render('users/login', {
        pageTitle: 'Iniciar sesión — CamiStar ★',
        activePage: 'login',
        errors: { email: 'No encontramos una cuenta con ese correo.' },
        oldData: { email },
        registeredOk: false,
      });
    }

    const isPasswordValid = userToLogin.password
      ? bcrypt.compareSync(password, userToLogin.password)
      : false;

    if (!isPasswordValid) {
      return res.status(400).render('users/login', {
        pageTitle: 'Iniciar sesión — CamiStar ★',
        activePage: 'login',
        errors: { password: 'Las credenciales no coinciden. Revisá tu contraseña.' },
        oldData: { email },
        registeredOk: false,
      });
    }

    req.session.userLogged = User.toSafeUser(userToLogin);

    if (req.body.remember) {
      res.cookie('userEmail', userToLogin.email, {
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 días
        httpOnly: true,
      });
    }

    return res.redirect('/users/profile');
  },

  // GET /users/register
  register(req, res) {
    res.render('users/register', {
      pageTitle: 'Crear cuenta — CamiStar ★',
      activePage: 'register',
      errors: {},
      oldData: {},
    });
  },

  // POST /users/register
  processRegister(req, res) {
    const firstName = (req.body.firstName || '').trim();
    const lastName = (req.body.lastName || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    const errors = {};
    if (!firstName) errors.firstName = 'Ingresá tu nombre.';
    if (!lastName) errors.lastName = 'Ingresá tu apellido.';
    if (!email) errors.email = 'Ingresá un correo válido.';
    if (!password || password.length < 8) {
      errors.password = 'La contraseña debe tener al menos 8 caracteres.';
    }

    if (email && User.findByField('email', email)) {
      errors.email = 'Ya existe una cuenta registrada con este email.';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).render('users/register', {
        pageTitle: 'Crear cuenta — CamiStar ★',
        activePage: 'register',
        errors,
        oldData: { firstName, lastName, email },
      });
    }

    const createdUser = User.create({
      firstName,
      lastName,
      email,
      password: bcrypt.hashSync(password, 10),
      avatar: req.file ? req.file.filename : 'default-avatar.svg',
      role: 'customer',
    });

    req.session.userLogged = User.toSafeUser(createdUser);
    return res.redirect('/users/profile');
  },

  // GET /users/profile
  profile(req, res) {
    res.render('users/profile', {
      pageTitle: `Mi perfil — CamiStar ★`,
      activePage: 'profile',
      user: req.session.userLogged,
    });
  },

  // POST /users/logout
  logout(req, res) {
    res.clearCookie('userEmail');
    req.session.destroy(() => {
      res.redirect('/');
    });
  },
};

module.exports = usersController;
