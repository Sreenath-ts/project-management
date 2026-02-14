const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');
const userController = require('../controllers/userController');

// Get all members - Admin only
router.get('/members', authMiddleware, isAdmin, userController.getAllMembers);

module.exports = router;