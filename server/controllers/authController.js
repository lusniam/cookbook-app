const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const hashPassword = require('../utils/hashPassword');

async function registerUser (req, res) {
    const { email, username, password } = req.body;

    try {
        await new User({ username, password, email }).save();
        res.status(201).json({ message: 'Użytkownik został zarejestrowany pomyślnie' });
    } catch (error) {
        res.status(500).json({ message: 'Błąd podczas rejestracji użytkownika', error });
    }
};

async function loginUser (req, res) {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) {
            res.status(401).json({ message: 'Nieprawidłowe dane logowania' });
            return;
        }

        const isMatch1 = await user.comparePassword(password);
        if (!isMatch1) {
            res.status(401).json({ message: 'Nieprawidłowe dane logowania' });
            return;
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.status(200).json({ token });
    } catch (error) {
        res.status(500).json({ message: 'Błąd podczas logowania', error });
    }
};

async function getUser (req, res) {
    const { id } = req.user;
    try {
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'Nie znaleziono użytkownika' });
        }
        res.status(200).json({ user: { id: user._id, username: user.username, email: user.email } });
    }
    catch (error) {
        res.status(500).json({ message: 'Błąd podczas pobierania użytkownika', error });
    }
};

async function updateUser (req, res) {
    const { id } = req.user;
    const { username, email, password } = req.body;

    if (!username && !email && !password) {
        return res.status(400).json({ message: 'Brak pól do zaktualizowania' });
    }

    try {
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'Nie znaleziono użytkownika' });
        }
        if (username) {
            user.username = username;
        }
        if (email) {
            user.email = email;
        }
        if (password) {
            const hashedPassword = await hashPassword(password);
            user.password = hashedPassword;
        }
        await user.save();
        res.status(200).json({ message: 'Użytkownik został zaktualizowany pomyślnie' });
    }
    catch (error) {
        res.status(500).json({ message: 'Błąd podczas aktualizacji użytkownika', error });
    }
};

async function logoutUser (req, res) {
    res.clearCookie('token');
    res.status(200).json({ message: 'Wylogowano pomyślnie' });
}

module.exports = {
    registerUser,
    loginUser,
    getUser,
    updateUser,
    logoutUser
};