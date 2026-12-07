const express = require('express');
const usersController = require('../controllers/usersController');
const uploadAvatar = require('../middlewares/uploadAvatarMiddleware');
const guestMiddleware = require('../middlewares/guestMiddleware');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

// Guest-only auth views & submissions
router.get('/login', guestMiddleware, usersController.login);
router.post('/login', guestMiddleware, usersController.processLogin);
router.get('/register', guestMiddleware, usersController.register);
router.post('/register', guestMiddleware, uploadAvatar.single('avatar'), usersController.processRegister);

// Authenticated profile & logout
router.get('/profile', authMiddleware, usersController.profile);
router.post('/logout', usersController.logout);

module.exports = router;
