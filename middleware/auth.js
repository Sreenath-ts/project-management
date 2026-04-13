const jwt = require('jsonwebtoken');
const { sendUnauthorized } = require('../helpers/response');

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return sendUnauthorized(res);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      id: decoded.user_id,
      email: decoded.email
    };
    next();
  } catch (_error) {
    return sendUnauthorized(res);
  }
};

module.exports = { authMiddleware };
