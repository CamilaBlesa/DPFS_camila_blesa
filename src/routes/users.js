const express = require('express');
const usersController = require('../controllers/usersController');
const { uploadAvatar } = require('../middlewares/uploadImageMiddleware');
const guestMiddleware = require('../middlewares/guestMiddleware');
const authMiddleware = require('../middlewares/authMiddleware');
const { registerValidations, loginValidations } = require('../middlewares/validateUsersMiddleware');

const router = express.Router();

// Guest-only auth views & submissions (con validaciones express-validator)
router.get('/login', guestMiddleware, usersController.login);
router.post('/login', guestMiddleware, loginValidations, usersController.processLogin);
router.get('/register', guestMiddleware, usersController.register);
router.post(
  '/register',
  guestMiddleware,
  uploadAvatar.single('avatar'),
  registerValidations,
  usersController.processRegister
);

// Authenticated profile & logout
router.get('/profile', authMiddleware, usersController.profile);
router.post('/logout', usersController.logout);

module.exports = router;
