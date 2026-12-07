const db = require('../../database/models');
const { toSafeUser } = require('../services/catalogService');

async function userLoggedMiddleware(req, res, next) {
  res.locals.isLogged = false;
  res.locals.userLogged = null;

  try {
    if (!req.session.userLogged && req.cookies?.userEmail) {
      const userFromCookie = await db.User.findOne({
        where: { email: String(req.cookies.userEmail).trim().toLowerCase() },
        include: ['role'],
      });
      if (userFromCookie) {
        req.session.userLogged = toSafeUser(userFromCookie);
      }
    }

    if (req.session.userLogged) {
      res.locals.isLogged = true;
      res.locals.userLogged = req.session.userLogged;
    }
  } catch (error) {
    // Si MySQL aún no fue inicializado, permitimos renderizar el resto con seguridad sin romper la cookie check
  }

  next();
}

module.exports = userLoggedMiddleware;
