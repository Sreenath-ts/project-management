const Task = require('../models/Task');
const Project = require('../models/Project');
const { sendSuccess, sendError } = require('../helpers/response');

// Get all tasks for a project
exports.getProjectTasks = async (req, res) => {
  try {
    const { projectId } = req.params;

    const hasAccess = await Project.hasAccess(projectId, req.user.id, req.user.role);
    
    if (!hasAccess) {
      return sendError(res, 'Access denied. You are not assigned to this project.', 403);
    }

    const tasks = await Task.findByProjectId(projectId);

    sendSuccess(res, { tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    sendError(res, 'Error fetching tasks.', 500, error);
  }
};

// Create task
exports.createTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description } = req.body;

    if (!title || !title.trim()) {
      return sendError(res, 'Task title is required.', 400);
    }

    const hasAccess = await Project.hasAccess(projectId, req.user.id, req.user.role);
    
    if (!hasAccess) {
      return sendError(res, 'Access denied. You are not assigned to this project.', 403);
    }

    const task = await Task.create({
      project_id: projectId,
      title,
      description,
      created_by: req.user.id
    });

    sendSuccess(res, { task }, 'Task created successfully.', 201);
  } catch (error) {
    console.error('Create task error:', error);
    sendError(res, 'Error creating task.', 500, error);
  }
};

// Get single task
exports.getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return sendError(res, 'Task not found.', 404);
    }

    const hasAccess = await Project.hasAccess(task.project_id, req.user.id, req.user.role);
    
    if (!hasAccess) {
      return sendError(res, 'Access denied.', 403);
    }

    sendSuccess(res, { task });
  } catch (error) {
    console.error('Get task error:', error);
    sendError(res, 'Error fetching task.', 500, error);
  }
};

// Update task status
exports.updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const taskId = req.params.id;

    if (!status) {
      return sendError(res, 'Status is required.', 400);
    }

    const validStatuses = ['todo', 'in_progress', 'done'];
    if (!validStatuses.includes(status)) {
      return sendError(res, 'Invalid status. Must be one of: todo, in_progress, done.', 400);
    }

    const task = await Task.findById(taskId);
    
    if (!task) {
      return sendError(res, 'Task not found.', 404);
    }

    const hasAccess = await Project.hasAccess(task.project_id, req.user.id, req.user.role);
    
    if (!hasAccess) {
      return sendError(res, 'Access denied. You are not assigned to this project.', 403);
    }

    const updatedTask = await Task.updateStatus(taskId, status);

    sendSuccess(res, { task: updatedTask }, 'Task status updated successfully.');
  } catch (error) {
    console.error('Update task status error:', error);
    
    if (error.message.includes('Invalid status transition')) {
      return sendError(res, error.message, 400);
    }

    sendError(res, 'Error updating task status.', 500, error);
  }
};

// Update task details
exports.updateTask = async (req, res) => {
  try {
    const { title, description } = req.body;
    const taskId = req.params.id;

    const task = await Task.findById(taskId);
    
    if (!task) {
      return sendError(res, 'Task not found.', 404);
    }

    const hasAccess = await Project.hasAccess(task.project_id, req.user.id, req.user.role);
    
    if (!hasAccess) {
      return sendError(res, 'Access denied.', 403);
    }

    const updatedTask = await Task.update(taskId, { 
      title: title || task.title, 
      description: description !== undefined ? description : task.description 
    });

    sendSuccess(res, { task: updatedTask }, 'Task updated successfully.');
  } catch (error) {
    console.error('Update task error:', error);
    sendError(res, 'Error updating task.', 500, error);
  }
};

// Delete task
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return sendError(res, 'Task not found.', 404);
    }

    const hasAccess = await Project.hasAccess(task.project_id, req.user.id, req.user.role);
    
    if (!hasAccess) {
      return sendError(res, 'Access denied.', 403);
    }

    await Task.delete(req.params.id);

    sendSuccess(res, {}, 'Task deleted successfully.');
  } catch (error) {
    console.error('Delete task error:', error);
    sendError(res, 'Error deleting task.', 500, error);
  }
};
