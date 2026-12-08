const path = require('path');
const multer = require('multer');

const ALLOWED_IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp'];

function createImageUploader(subfolder, prefix) {
  const storage = multer.diskStorage({
    destination(req, file, cb) {
      cb(null, path.join(__dirname, '..', '..', 'public', 'images', subfolder));
    },
    filename(req, file, cb) {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${prefix}-${Date.now()}${ext}`);
    },
  });

  return multer({
    storage,
    fileFilter(req, file, cb) {
      const ext = path.extname(file.originalname).toLowerCase();
      if (!ALLOWED_IMAGE_EXTS.includes(ext)) {
        req.fileValidationError = 'Formato de imagen inválido. Usá JPG, JPEG, PNG o WEBP.';
        return cb(null, false);
      }
      return cb(null, true);
    },
  });
}

module.exports = {
  uploadAvatar: createImageUploader('users', 'avatar'),
  uploadMovieCover: createImageUploader('products', 'movie'),
};
