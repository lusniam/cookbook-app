const bcrypt = require('bcrypt');
require('dotenv').config();

const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(Number(process.env.SALT_ROUNDS || 10));
    const hashedPassword = await bcrypt.hash(password, salt);
    return hashedPassword;
};

module.exports = hashPassword;