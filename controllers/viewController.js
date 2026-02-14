const User = require('../models/User');

// Render login page
exports.loginPage = (req, res) => {
  res.render('login');
};

// Render register page
exports.registerPage = (req, res) => {
  res.render('register');
};

// Render dashboard
exports.dashboard = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.render('dashboard', { user });
  } catch (error) {
    res.redirect('/login');
  }
};

// Render projects listing
exports.projectsPage = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.render('projects', { user });
  } catch (error) {
    res.redirect('/login');
  }
};

// Render project detail page
exports.projectDetailPage = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.render('project-detail', { user });
  } catch (error) {
    res.redirect('/login');
  }
};
