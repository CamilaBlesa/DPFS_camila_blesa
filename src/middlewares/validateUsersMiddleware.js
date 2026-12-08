const { body } = require('express-validator');
const db = require('../../database/models');

const registerValidations = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('Ingresá tu nombre.')
    .bail()
    .isLength({ min: 2 })
    .withMessage('El nombre debe tener al menos 2 caracteres.'),

  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Ingresá tu apellido.')
    .bail()
    .isLength({ min: 2 })
    .withMessage('El apellido debe tener al menos 2 caracteres.'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Ingresá tu email.')
    .bail()
    .isEmail()
    .withMessage('Ingresá un formato de email válido (ej: camila@ejemplo.com).')
    .normalizeEmail()
    .custom(async (value) => {
      try {
        const existing = await db.User.findOne({ where: { email: value } });
        if (existing) {
          throw new Error('Ya existe una cuenta registrada con este email.');
        }
      } catch (err) {
        if (err.message.includes('Ya existe una cuenta')) throw err;
        // Si MySQL no está encendido aún, dejamos que el controlador informe o maneje la conexión
      }
      return true;
    }),

  body('password')
    .notEmpty()
    .withMessage('Ingresá una contraseña.')
    .bail()
    .isLength({ min: 8 })
    .withMessage('La contraseña debe tener al menos 8 caracteres.')
    .matches(/(?=.*\d)(?=.*[a-z])(?=.*[A-Z])/)
    .withMessage('La contraseña debe incluir al menos una mayúscula, una minúscula y un número.'),

  body('avatar').custom((value, { req }) => {
    if (req.fileValidationError) {
      throw new Error(req.fileValidationError);
    }
    return true;
  }),
];

const loginValidations = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Ingresá tu email.')
    .bail()
    .isEmail()
    .withMessage('Ingresá un correo válido.'),

  body('password')
    .notEmpty()
    .withMessage('Ingresá tu contraseña.'),
];

module.exports = {
  registerValidations,
  loginValidations,
};
