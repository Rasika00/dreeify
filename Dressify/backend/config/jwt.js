const crypto = require('crypto');

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be configured in production.');
}

if (!process.env.JWT_SECRET) {
    console.warn('JWT_SECRET is not set; a temporary development secret will be used.');
}

module.exports = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
