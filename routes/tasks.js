const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const taskController = require('../controllers/taskController');
const { validate } = require('../middleware/validate');
const {
  projectParamsSchema,
  taskParamsSchema,
  projectTaskQuerySchema,
  createTaskSchema,
  updateTaskSchema
} = require('../validation/schemas');

router.get('/projects/:id/tasks', authMiddleware, validate(projectParamsSchema, 'params'), validate(projectTaskQuerySchema, 'query'), taskController.getProjectTasks);
router.post('/projects/:id/tasks', authMiddleware, validate(projectParamsSchema, 'params'), validate(createTaskSchema), taskController.createTask);
router.patch('/tasks/:id', authMiddleware, validate(taskParamsSchema, 'params'), validate(updateTaskSchema), taskController.updateTask);
router.delete('/tasks/:id', authMiddleware, validate(taskParamsSchema, 'params'), taskController.deleteTask);

module.exports = router;
