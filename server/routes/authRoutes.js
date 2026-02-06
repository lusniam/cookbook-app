const express = require('express');
const { registerUser, loginUser, getUser, updateUser, logoutUser } = require('../controllers/authController');
const validationMiddleware = require('../middleware/validationMiddleware');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', validationMiddleware.validateRegistration, registerUser);
router.post('/login', validationMiddleware.validateLogin, loginUser);
router.get('/me', authMiddleware, getUser);
router.put('/me', authMiddleware, validationMiddleware.validateUpdateUser, updateUser);
router.delete('/logout', authMiddleware, logoutUser);

module.exports = router;