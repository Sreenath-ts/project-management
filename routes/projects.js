const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');
const projectController = require('../controllers/projectController');

router.get('/', authMiddleware, projectController.getAllProjects);
router.get('/:id', authMiddleware, projectController.getProject);
router.post('/', authMiddleware, isAdmin, projectController.createProject);
router.delete('/:id', authMiddleware, isAdmin, projectController.deleteProject);
router.post('/:id/members', authMiddleware, isAdmin, projectController.assignMember);
router.delete('/:id/members/:userId', authMiddleware, isAdmin, projectController.removeMember);
router.get('/:id/members', authMiddleware, projectController.getMembers);

module.exports = router;
