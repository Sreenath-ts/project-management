const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const taskController = require('../controllers/taskController');

router.get('/projects/:projectId/tasks', authMiddleware, taskController.getProjectTasks);
router.post('/projects/:projectId/tasks', authMiddleware, taskController.createTask);
router.get('/tasks/:id', authMiddleware, taskController.getTask);
router.patch('/tasks/:id/status', authMiddleware, taskController.updateTaskStatus);
router.put('/tasks/:id', authMiddleware, taskController.updateTask);
router.delete('/tasks/:id', authMiddleware, taskController.deleteTask);

module.exports = router;
