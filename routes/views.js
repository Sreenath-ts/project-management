const express = require('express');
const router = express.Router();
const { authPage } = require('../middleware/auth');
const viewController = require('../controllers/viewController');

router.get('/', (req, res) => res.redirect('/login'));
router.get('/login', viewController.loginPage);
router.get('/register', viewController.registerPage);
router.get('/dashboard', authPage, viewController.dashboard);
router.get('/projects', authPage, viewController.projectsPage);
router.get('/projects/:id', authPage, viewController.projectDetailPage);

module.exports = router;
