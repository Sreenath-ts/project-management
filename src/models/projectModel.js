const pool = require('../config/db');

async function listAccessibleProjects({ userId, page = 1, limit = 20 }) {
  const offset = (page - 1) * limit;
  const totalResult = await pool.query(
    `SELECT COUNT(DISTINCT p.id) AS total
     FROM projects p
     LEFT JOIN tasks t ON t.project_id = p.id
     WHERE p.owner_id = $1
        OR t.assignee_id = $1
        OR t.created_by = $1`,
    [userId]
  );
  const result = await pool.query(
    `SELECT DISTINCT p.*
     FROM projects p
     LEFT JOIN tasks t ON t.project_id = p.id
     WHERE p.owner_id = $1
        OR t.assignee_id = $1
        OR t.created_by = $1
     ORDER BY p.created_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );
  return {
    projects: result.rows,
    total: Number(totalResult.rows[0].total),
    page,
    limit
  };
}

async function findProjectById(projectId) {
  const result = await pool.query('SELECT * FROM projects WHERE id = $1', [projectId]);
  return result.rows[0];
}

async function hasProjectTaskAccess(projectId, userId) {
  const result = await pool.query(
    `SELECT 1
     FROM tasks
     WHERE project_id = $1 AND (assignee_id = $2 OR created_by = $2)
     LIMIT 1`,
    [projectId, userId]
  );
  return result.rows.length > 0;
}

async function createProject({ name, description, ownerId }) {
  const result = await pool.query(
    `INSERT INTO projects (name, description, owner_id)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [name, description, ownerId]
  );
  return result.rows[0];
}

async function updateProject({ id, name, description }) {
  const result = await pool.query(
    `UPDATE projects
     SET name = COALESCE($1, name),
         description = COALESCE($2, description)
     WHERE id = $3
     RETURNING *`,
    [name, description, id]
  );
  return result.rows[0];
}

async function deleteProject(projectId) {
  await pool.query('DELETE FROM projects WHERE id = $1', [projectId]);
}

async function getProjectStats(projectId) {
  const byStatusResult = await pool.query(
    `SELECT status, COUNT(*)::int AS count
     FROM tasks
     WHERE project_id = $1
     GROUP BY status`,
    [projectId]
  );

  const byAssigneeResult = await pool.query(
    `SELECT assignee_id, COUNT(*)::int AS count
     FROM tasks
     WHERE project_id = $1
     GROUP BY assignee_id`,
    [projectId]
  );

  return {
    by_status: byStatusResult.rows,
    by_assignee: byAssigneeResult.rows
  };
}

module.exports = {
  listAccessibleProjects,
  findProjectById,
  hasProjectTaskAccess,
  createProject,
  updateProject,
  deleteProject,
  getProjectStats
};
