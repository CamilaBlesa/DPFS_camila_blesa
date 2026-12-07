const path = require('path');
const express = require('express');
const multer = require('multer');
const productsController = require('../controllers/productsController');

const router = express.Router();

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, path.join(__dirname, '..', '..', 'public', 'images', 'products'));
  },
  filename(req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `movie-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  fileFilter(req, file, cb) {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, allowed.includes(ext));
  },
});

// 7 RESTful CRUD routes for Sprint 4
router.get('/', productsController.index);
router.get('/create', productsController.create);
router.get('/:id', productsController.detail);
router.post('/', upload.single('image'), productsController.store);
router.get('/:id/edit', productsController.edit);
router.put('/:id', upload.single('image'), productsController.update);
router.delete('/:id', productsController.destroy);

module.exports = router;
