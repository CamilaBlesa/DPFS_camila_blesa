const fs = require('fs');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const db = require('../../database/models');
const { toSafeUser } = require('../services/catalogService');

function cleanupUploadedFile(file) {
  if (file?.path && fs.existsSync(file.path)) {
    fs.unlinkSync(file.path);
  }
}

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
  async processLogin(req, res, next) {
    try {
      const result = validationResult(req);
      const email = (req.body.email || '').trim().toLowerCase();

      if (!result.isEmpty()) {
        return res.status(400).render('users/login', {
          pageTitle: 'Iniciar sesión — CamiStar ★',
          activePage: 'login',
          errors: result.mapped(),
          oldData: { email },
          registeredOk: false,
        });
      }

      const password = req.body.password || '';
      const userToLogin = await db.User.findOne({
        where: { email },
        include: ['role'],
      });

      if (!userToLogin) {
        return res.status(400).render('users/login', {
          pageTitle: 'Iniciar sesión — CamiStar ★',
          activePage: 'login',
          errors: { email: { msg: 'No encontramos una cuenta con ese correo.' } },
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
          errors: { password: { msg: 'Las credenciales no coinciden. Revisá tu contraseña.' } },
          oldData: { email },
          registeredOk: false,
        });
      }

      req.session.userLogged = toSafeUser(userToLogin);

      if (req.body.remember) {
        res.cookie('userEmail', userToLogin.email, {
          maxAge: 1000 * 60 * 60 * 24 * 7,
          httpOnly: true,
        });
      }

      return res.redirect('/users/profile');
    } catch (error) {
      return next(error);
    }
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
  async processRegister(req, res, next) {
    try {
      const result = validationResult(req);
      if (!result.isEmpty()) {
        cleanupUploadedFile(req.file);
        return res.status(400).render('users/register', {
          pageTitle: 'Crear cuenta — CamiStar ★',
          activePage: 'register',
          errors: result.mapped(),
          oldData: req.body,
        });
      }

      const firstName = (req.body.firstName || '').trim();
      const lastName = (req.body.lastName || '').trim();
      const email = (req.body.email || '').trim().toLowerCase();
      const password = req.body.password || '';

      const [customerRole] = await db.Role.findOrCreate({ where: { name: 'customer' } });

      const createdUser = await db.User.create({
        firstName,
        lastName,
        email,
        password: bcrypt.hashSync(password, 10),
        avatar: req.file ? req.file.filename : 'default-avatar.svg',
        roleId: customerRole.id,
      });

      const reloaded = await db.User.findByPk(createdUser.id, { include: ['role'] });
      req.session.userLogged = toSafeUser(reloaded);
      return res.redirect('/users/profile');
    } catch (error) {
      cleanupUploadedFile(req.file);
      return next(error);
    }
  },

  // GET /users/profile
  profile(req, res) {
    res.render('users/profile', {
      pageTitle: 'Mi perfil — CamiStar ★',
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
