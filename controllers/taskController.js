const { sendJson, sendForbidden, sendNotFound } = require('../helpers/response');
const { findProjectById } = require('../models/projectModel');
const {
  listTasksByProject,
  findTaskById,
  hasProjectTaskAccess,
  createTask,
  updateTaskById,
  deleteTaskById
} = require('../models/taskModel');

// Get all tasks for a project
exports.getProjectTasks = async (req, res) => {
  try {
    const projectId = req.params.id || req.params.projectId;
    const { status, assignee, page, limit } = req.query;
    const project = await findProjectById(projectId);
    if (!project) return sendNotFound(res);

    const canViewViaTask = await hasProjectTaskAccess(projectId, req.user.id);
    if (project.owner_id !== req.user.id && !canViewViaTask) {
      return sendForbidden(res);
    }

    const result = await listTasksByProject({ projectId, status, assignee, page, limit });
    return sendJson(res, 200, result);
  } catch (_error) {
    return sendJson(res, 500, { error: 'internal server error' });
  }
};

// Create task
exports.createTask = async (req, res) => {
  try {
    const projectId = req.params.id || req.params.projectId;
    const assigneeInput = req.body.assignee_id ?? req.body.assignee ?? null;
    const { title, description, status, priority, due_date } = req.body;
    const project = await findProjectById(projectId);
    if (!project) return sendNotFound(res);
    if (project.owner_id !== req.user.id) {
      const hasAccessViaTask = await hasProjectTaskAccess(projectId, req.user.id);
      if (!hasAccessViaTask) return sendForbidden(res);
    }

    const task = await createTask({
      title,
      description: description || null,
      status: status || 'todo',
      priority: priority || 'medium',
      projectId,
      assigneeId: assigneeInput,
      dueDate: due_date || null,
      createdBy: req.user.id
    });
    return sendJson(res, 201, task);
  } catch (_error) {
    return sendJson(res, 500, { error: 'internal server error' });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const allowed = ['title', 'description', 'status', 'priority', 'assignee_id', 'assignee', 'due_date'];
    const updates = {};
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body, key)) {
        updates[key] = req.body[key];
      }
    }
    if (Object.prototype.hasOwnProperty.call(updates, 'assignee') && !Object.prototype.hasOwnProperty.call(updates, 'assignee_id')) {
      updates.assignee_id = updates.assignee;
    }
    const task = await findTaskById(id);
    if (!task) return sendNotFound(res);

    const project = await findProjectById(task.project_id);
    if (!project) return sendNotFound(res);
    const canEdit = project.owner_id === req.user.id || task.assignee_id === req.user.id || task.created_by === req.user.id;
    if (!canEdit) return sendForbidden(res);

    const updatedTask = await updateTaskById(id, updates);
    return sendJson(res, 200, updatedTask);
  } catch (_error) {
    return sendJson(res, 500, { error: 'internal server error' });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await findTaskById(id);
    if (!task) return sendNotFound(res);
    const project = await findProjectById(task.project_id);
    if (!project) return sendNotFound(res);
    const canDelete = project.owner_id === req.user.id || task.created_by === req.user.id;
    if (!canDelete) return sendForbidden(res);
    await deleteTaskById(id);
    return res.status(204).send();
  } catch (_error) {
    return sendJson(res, 500, { error: 'internal server error' });
  }
};
