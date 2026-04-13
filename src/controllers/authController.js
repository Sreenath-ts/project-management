const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { sendJson, sendUnauthorized } = require('../helpers/response');
const { createUser, findUserByEmail } = require('../models/userModel');

// Register user
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = email;
    const hash = await bcrypt.hash(password, 12);

    const user = await createUser({
      name,
      email: normalizedEmail,
      passwordHash: hash
    });
    const token = jwt.sign(
      { user_id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    return sendJson(res, 201, { token, user });
  } catch (error) {
    if (error.code === '23505') {
      return sendJson(res, 400, { error: 'validation failed', fields: { email: 'already exists' } });
    }
    return sendJson(res, 500, { error: 'internal server error' });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email;
    const user = await findUserByEmail(normalizedEmail);
    if (!user) return sendUnauthorized(res);

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return sendUnauthorized(res);

    const token = jwt.sign(
      { user_id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    return sendJson(res, 200, {
      token,
      user: { id: user.id, name: user.name, email: user.email, created_at: user.created_at }
    });
  } catch (error) {
    return sendJson(res, 500, { error: 'internal server error' });
  }
};

exports.logout = (_req, res) => sendJson(res, 200, { ok: true });
exports.getCurrentUser = (_req, res) => sendJson(res, 404, { error: 'not found' });
