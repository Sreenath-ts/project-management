const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../helpers/response');

// Register user
exports.register = async (req, res) => {
  try {
    const { email, password, name, role } = req.body;

    // Validate required fields
    if (!email || !email.trim()) {
      return sendError(res, 'Email is required.', 400);
    }

    if (!password || !password.trim()) {
      return sendError(res, 'Password is required.', 400);
    }

    if (!name || !name.trim()) {
      return sendError(res, 'Name is required.', 400);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return sendError(res, 'Invalid email format.', 400);
    }

    // Validate password length
    if (password.length < 6) {
      return sendError(res, 'Password must be at least 6 characters long.', 400);
    }

    const existingUser = await User.findByEmail(email.trim());
    if (existingUser) {
      return sendError(res, 'User with this email already exists.', 400);
    }

    const user = await User.create({
       email:email.trim().toLowerCase(), 
       password, 
       name, 
       role: role || 'member' 
      });

    sendSuccess(res, {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    }, 'User registered successfully.', 201);
  } catch (error) {
    console.error('Register error:', error);
    sendError(res, 'Error registering user.', 500, error);
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 'Email and password are required.', 400);
    }

    const user = await User.findByEmail(email);
    if (!user) {
      return sendError(res, 'Invalid email or password.', 401);
    }

    const isValidPassword = await User.comparePassword(password, user.password);
    if (!isValidPassword) {
      return sendError(res, 'Invalid email or password.', 401);
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000
    });

    sendSuccess(res, {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    }, 'Login successful.');
  } catch (error) {
    console.error('Login error:', error);
    sendError(res, 'Error logging in.', 500, error);
  }
};

// Logout user
exports.logout = (req, res) => {
  res.clearCookie('token');
  sendSuccess(res, {}, 'Logout successful.');
};

// Get current user
exports.getCurrentUser = async (req, res) => {
  try {
    const token = req.cookies.token;
    
    if (!token) {
      return sendError(res, 'Not authenticated.', 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return sendError(res, 'User not found.', 404);
    }

    sendSuccess(res, { user });
  } catch (error) {
    sendError(res, 'Invalid token.', 401, error);
  }
};
