const { body } = require('express-validator');

const productValidations = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Ingresá el nombre de la película.')
    .bail()
    .isLength({ min: 5 })
    .withMessage('El nombre de la película debe tener al menos 5 caracteres.'),

  body('description')
    .trim()
    .notEmpty()
    .withMessage('Escribí la sinopsis o descripción de la película.')
    .bail()
    .isLength({ min: 20 })
    .withMessage('La descripción debe tener al menos 20 caracteres.'),

  body('category')
    .trim()
    .notEmpty()
    .withMessage('Seleccioná una categoría para el catálogo.'),

  body('price')
    .notEmpty()
    .withMessage('Ingresá el precio en pesos.')
    .bail()
    .isFloat({ min: 100 })
    .withMessage('El precio debe ser numérico y mayor o igual a $100.'),

  body('image').custom((value, { req }) => {
    if (req.fileValidationError) {
      throw new Error(req.fileValidationError);
    }
    return true;
  }),
];

module.exports = {
  productValidations,
};
