const jwt = require('jsonwebtoken');
const jwtSecret = require('../config/jwt');

module.exports = (req, res, next) => {
    const authorization = req.headers.authorization || '';
    const [scheme, token] = authorization.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Authentication required.' });
    }

    try {
        req.user = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
        next();
    } catch {
        return res.status(401).json({ error: 'Invalid or expired authentication token.' });
    }
};
