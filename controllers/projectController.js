const Project = require('../models/Project');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../helpers/response');

// Get all projects for current user
exports.getAllProjects = async (req, res) => {
  try {
    const projects = await Project.findByUserId(req.user.id, req.user.role === 'admin');
    sendSuccess(res, { projects });
  } catch (error) {
    console.error('Get projects error:', error);
    sendError(res, 'Error fetching projects.', 500, error);
  }
};

// Get single project
exports.getProject = async (req, res) => {
  try {
    const projectId = req.params.id;
    
    const hasAccess = await Project.hasAccess(projectId, req.user.id, req.user.role);
    
    if (!hasAccess) {
      return sendError(res, 'Access denied. You are not assigned to this project.', 403);
    }

    const project = await Project.findById(projectId);
    
    if (!project) {
      return sendError(res, 'Project not found.', 404);
    }

    const members = await Project.getMembers(projectId);

    sendSuccess(res, {
      project: {
        ...project,
        members
      }
    });
  } catch (error) {
    console.error('Get project error:', error);
    sendError(res, 'Error fetching project.', 500, error);
  }
};

// Create project
exports.createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return sendError(res, 'Project name is required.', 400);
    }

    const project = await Project.create({
      name,
      description,
      created_by: req.user.id
    });

    sendSuccess(res, { project }, 'Project created successfully.', 201);
  } catch (error) {
    console.error('Create project error:', error);
    sendError(res, 'Error creating project.', 500, error);
  }
};

// Delete project
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.delete(req.params.id);
    
    if (!project) {
      return sendError(res, 'Project not found.', 404);
    }

    sendSuccess(res, { project }, 'Project deleted successfully.');
  } catch (error) {
    console.error('Delete project error:', error);
    sendError(res, 'Error deleting project.', 500, error);
  }
};

// Assign member to project
exports.assignMember = async (req, res) => {
  try {
    const { userId } = req.body;
    const projectId = req.params.id;

    if (!userId) {
      return sendError(res, 'User ID is required.', 400);
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return sendError(res, 'Project not found.', 404);
    }

    const user = await User.findById(userId);
    if (!user) {
      return sendError(res, 'User not found.', 404);
    }

    await Project.assignMember(projectId, userId);

    sendSuccess(res, {}, 'Member assigned to project successfully.');
  } catch (error) {
    console.error('Assign member error:', error);
    sendError(res, 'Error assigning member to project.', 500, error);
  }
};

// Remove member from project
exports.removeMember = async (req, res) => {
  try {
    const { id: projectId, userId } = req.params;

    await Project.removeMember(projectId, userId);

    sendSuccess(res, {}, 'Member removed from project successfully.');
  } catch (error) {
    console.error('Remove member error:', error);
    sendError(res, 'Error removing member from project.', 500, error);
  }
};

// Get project members
exports.getMembers = async (req, res) => {
  try {
    const projectId = req.params.id;
    
    const hasAccess = await Project.hasAccess(projectId, req.user.id, req.user.role);
    
    if (!hasAccess) {
      return sendError(res, 'Access denied.', 403);
    }

    const members = await Project.getMembers(projectId);

    sendSuccess(res, { members });
  } catch (error) {
    console.error('Get members error:', error);
    sendError(res, 'Error fetching project members.', 500, error);
  }
};
