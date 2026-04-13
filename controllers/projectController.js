const { sendJson, sendForbidden, sendNotFound } = require('../helpers/response');
const {
  listAccessibleProjects,
  findProjectById,
  hasProjectTaskAccess,
  createProject: createProjectRecord,
  updateProject: updateProjectRecord,
  deleteProject: deleteProjectRecord,
  getProjectStats: getProjectStatsData
} = require('../models/projectModel');
const { listProjectTasks } = require('../models/taskModel');

// Get all projects for current user
exports.getAllProjects = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const result = await listAccessibleProjects({ userId: req.user.id, page, limit });
    return sendJson(res, 200, result);
  } catch (_error) {
    return sendJson(res, 500, { error: 'internal server error' });
  }
};

// Get single project
exports.getProject = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await findProjectById(id);
    if (!project) return sendNotFound(res);

    const hasAccessViaTask = await hasProjectTaskAccess(id, req.user.id);
    const hasAccess = project.owner_id === req.user.id || hasAccessViaTask;
    if (!hasAccess) return sendForbidden(res);

    const tasks = await listProjectTasks(id);
    return sendJson(res, 200, { ...project, tasks });
  } catch (_error) {
    return sendJson(res, 500, { error: 'internal server error' });
  }
};

// Create project
exports.createProject = async (req, res) => {
  try {
    const { name, description } = req.body;
    const project = await createProjectRecord({
      name,
      description: description || null,
      ownerId: req.user.id
    });
    return sendJson(res, 201, project);
  } catch (_error) {
    return sendJson(res, 500, { error: 'internal server error' });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const project = await findProjectById(id);
    if (!project) return sendNotFound(res);
    if (project.owner_id !== req.user.id) return sendForbidden(res);
    const updated = await updateProjectRecord({
      id,
      name: name || null,
      description: description ?? null
    });
    return sendJson(res, 200, updated);
  } catch (_error) {
    return sendJson(res, 500, { error: 'internal server error' });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await findProjectById(id);
    if (!project) return sendNotFound(res);
    if (project.owner_id !== req.user.id) return sendForbidden(res);
    await deleteProjectRecord(id);
    return res.status(204).send();
  } catch (_error) {
    return sendJson(res, 500, { error: 'internal server error' });
  }
};

exports.getProjectStats = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await findProjectById(id);
    if (!project) return sendNotFound(res);
    const hasAccessViaTask = await hasProjectTaskAccess(id, req.user.id);
    const hasAccess = project.owner_id === req.user.id || hasAccessViaTask;
    if (!hasAccess) return sendForbidden(res);
    const stats = await getProjectStatsData(id);
    return sendJson(res, 200, { project_id: id, ...stats });
  } catch (_error) {
    return sendJson(res, 500, { error: 'internal server error' });
  }
};
