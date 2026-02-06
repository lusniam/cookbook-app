const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { default: mongoose } = require('mongoose');

const validateRegistration = [
    body('username')
        .isString()
        .isLength({ min: 3 })
        .withMessage('Nazwa użytkownika musi mieć co najmniej 3 znaki')
        .custom(async (value) => {
            const user = await User.findOne({ username: value });
            if (user) {
                return Promise.reject('Nazwa użytkownika jest już zajęta');
            }
        }),
    body('email')
        .isEmail()
        .withMessage('Nieprawidłowy adres e-mail')
        .custom(async (value) => {
            const user = await User.findOne({ email: value });
            if (user) {
                return Promise.reject('Adres e-mail jest już zajęty');
            }
        }),
    body('password')
        .isString()
        .isLength({ min: 6 })
        .withMessage('Hasło musi mieć co najmniej 6 znaków'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    }
];

const validateLogin = [
    body('email')
        .isEmail()
        .withMessage('Nieprawidłowy adres e-mail')
        .custom(async (value) => {
            const user = await User.findOne({ email: value });
            if (!user) {
                return Promise.reject('Nie znaleziono adresu e-mail');
            }
        }
    ),
    body('password')
        .notEmpty()
        .withMessage('Hasło jest wymagane'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    }
];

const validateUpdateUser = [
    body('username')
        .optional()
        .isString()
        .isLength({ min: 3 })
        .withMessage('Nazwa użytkownika musi mieć co najmniej 3 znaki')
        .custom(async (value, { req }) => {
            const user = await User.findOne({ username: value });
            if (user && user._id.toString() !== req.user.id) {
                return Promise.reject('Nazwa użytkownika jest już zajęta');
            }
        }
    ),
    body('email')
        .optional()
        .isEmail()
        .withMessage('Nieprawidłowy adres e-mail')
        .custom(async (value, { req }) => {
            const user = await User.findOne({ email: value });
            if (user && user._id.toString() !== req.user.id) {
                return Promise.reject('Adres e-mail jest już zajęty');
            }
        }
    ),
    body('password')
        .optional()
        .isString()
        .isLength({ min: 6 })
        .withMessage('Hasło musi mieć co najmniej 6 znaków'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    }
];

const validateRecipe = [
    body('title')
        .isString()
        .isLength({ min: 3 })
        .withMessage('Tytuł musi mieć co najmniej 3 znaki'),
    body('ingredients')
        .isArray({ min: 1 })
        .withMessage('Składniki muszą być tablicą z przynajmniej jednym elementem'),
    body('instructions')
        .isString()
        .isLength({ min: 10 })
        .withMessage('Instrukcje muszą mieć co najmniej 10 znaków'),
    body('createdBy')
        .isString()
        .withMessage('createdBy musi być poprawnym identyfikatorem użytkownika')
        .custom(async (value) => {
            const user = await User.findById(new mongoose.Types.ObjectId(value));
            if (!user) {
                return Promise.reject('Nie znaleziono użytkownika');
            }
        }),
    body('imageUrl')
        .optional()
        .isString()
        .withMessage('imageUrl musi być poprawnym URL'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    }
];

module.exports = {
    validateRegistration,
    validateLogin,
    validateUpdateUser,
    validateRecipe
};
