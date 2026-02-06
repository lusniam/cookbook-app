const jwt = require('jsonwebtoken');
const User = require('../models/User');

function authMiddleware (req, res, next) {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({ message: 'Odmowa dostępu. Brak tokena.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Nieprawidłowy token.' });
    }
}

module.exports = authMiddleware;