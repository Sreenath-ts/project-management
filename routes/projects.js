const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const projectController = require('../controllers/projectController');
const { validate } = require('../middleware/validate');
const {
  createProjectSchema,
  updateProjectSchema,
  projectParamsSchema,
  projectsQuerySchema
} = require('../validation/schemas');

router.get('/', authMiddleware, validate(projectsQuerySchema, 'query'), projectController.getAllProjects);
router.get('/:id/stats', authMiddleware, validate(projectParamsSchema, 'params'), projectController.getProjectStats);
router.get('/:id', authMiddleware, validate(projectParamsSchema, 'params'), projectController.getProject);
router.post('/', authMiddleware, validate(createProjectSchema), projectController.createProject);
router.patch('/:id', authMiddleware, validate(projectParamsSchema, 'params'), validate(updateProjectSchema), projectController.updateProject);
router.delete('/:id', authMiddleware, validate(projectParamsSchema, 'params'), projectController.deleteProject);

module.exports = router;
