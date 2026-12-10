const db = require('../../database/models');
const { toSafeUser, isDbUnavailable, readUsersJson } = require('../services/catalogService');

async function userLoggedMiddleware(req, res, next) {
  res.locals.isLogged = false;
  res.locals.userLogged = null;
  res.locals.cartCount = Array.isArray(req.session?.cart)
    ? req.session.cart.reduce((sum, item) => sum + (Number(item.qty) || 1), 0)
    : 0;

  try {
    if (!req.session.userLogged && req.cookies?.userEmail) {
      const targetEmail = String(req.cookies.userEmail).trim().toLowerCase();
      let userFromCookie = null;
      try {
        userFromCookie = await db.User.findOne({
          where: { email: targetEmail },
          include: ['role'],
        });
      } catch (dbErr) {
        if (!isDbUnavailable(dbErr)) throw dbErr;
        userFromCookie =
          readUsersJson().find((u) => String(u.email || '').toLowerCase() === targetEmail) || null;
      }

      if (userFromCookie) {
        req.session.userLogged = toSafeUser(userFromCookie);
      }
    }

    if (req.session.userLogged) {
      res.locals.isLogged = true;
      res.locals.userLogged = req.session.userLogged;
    }
  } catch (error) {
    // No interrumpimos la navegación si fallara la lectura de sesión/cookie
  }

  next();
}

module.exports = userLoggedMiddleware;
