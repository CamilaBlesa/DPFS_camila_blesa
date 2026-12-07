const usersController = {
  login(req, res) {
    res.render('users/login', {
      pageTitle: 'Iniciar sesión — CamiStar ★',
      activePage: 'login',
    });
  },

  register(req, res) {
    res.render('users/register', {
      pageTitle: 'Crear cuenta — CamiStar ★',
      activePage: 'register',
    });
  },
};

module.exports = usersController;
