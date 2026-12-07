const User = require('../models/User');

function userLoggedMiddleware(req, res, next) {
  res.locals.isLogged = false;
  res.locals.userLogged = null;

  if (!req.session.userLogged && req.cookies?.userEmail) {
    const userFromCookie = User.findByField('email', req.cookies.userEmail);
    if (userFromCookie) {
      req.session.userLogged = User.toSafeUser(userFromCookie);
    }
  }

  if (req.session.userLogged) {
    res.locals.isLogged = true;
    res.locals.userLogged = req.session.userLogged;
  }

  next();
}

module.exports = userLoggedMiddleware;
