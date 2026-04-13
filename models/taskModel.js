const pool = require('../config/db');

async function listTasksByProject({ projectId, status, assignee, page = 1, limit = 20 }) {
  const clauses = ['project_id = $1'];
  const values = [projectId];

  if (status) {
    values.push(status);
    clauses.push(`status = $${values.length}`);
  }

  if (assignee) {
    values.push(assignee);
    clauses.push(`assignee_id = $${values.length}`);
  }

  const totalResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM tasks WHERE ${clauses.join(' AND ')}`,
    values
  );
  const offset = (page - 1) * limit;
  values.push(limit);
  values.push(offset);
  const result = await pool.query(
    `SELECT * FROM tasks WHERE ${clauses.join(' AND ')} ORDER BY created_at DESC LIMIT $${values.length - 1} OFFSET $${values.length}`,
    values
  );
  return {
    tasks: result.rows,
    total: Number(totalResult.rows[0].total),
    page,
    limit
  };
}

async function listProjectTasks(projectId) {
  const result = await pool.query(
    'SELECT * FROM tasks WHERE project_id = $1 ORDER BY created_at DESC',
    [projectId]
  );
  return result.rows;
}

async function findTaskById(taskId) {
  const result = await pool.query('SELECT * FROM tasks WHERE id = $1', [taskId]);
  return result.rows[0];
}

async function hasProjectTaskAccess(projectId, userId) {
  const result = await pool.query(
    'SELECT 1 FROM tasks WHERE project_id = $1 AND (assignee_id = $2 OR created_by = $2) LIMIT 1',
    [projectId, userId]
  );
  return result.rows.length > 0;
}

async function createTask(payload) {
  const result = await pool.query(
    `INSERT INTO tasks (title, description, status, priority, project_id, assignee_id, due_date, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING *`,
    [
      payload.title,
      payload.description,
      payload.status,
      payload.priority,
      payload.projectId,
      payload.assigneeId,
      payload.dueDate,
      payload.createdBy
    ]
  );
  return result.rows[0];
}

async function updateTaskById(taskId, updates) {
  const result = await pool.query(
    `UPDATE tasks
     SET title = COALESCE($1, title),
         description = COALESCE($2, description),
         status = COALESCE($3, status),
         priority = COALESCE($4, priority),
         assignee_id = COALESCE($5, assignee_id),
         due_date = COALESCE($6, due_date),
         updated_at = NOW()
     WHERE id = $7
     RETURNING *`,
    [
      updates.title ?? null,
      updates.description ?? null,
      updates.status ?? null,
      updates.priority ?? null,
      updates.assignee_id ?? null,
      updates.due_date ?? null,
      taskId
    ]
  );
  return result.rows[0];
}

async function deleteTaskById(taskId) {
  await pool.query('DELETE FROM tasks WHERE id = $1', [taskId]);
}

module.exports = {
  listTasksByProject,
  listProjectTasks,
  findTaskById,
  hasProjectTaskAccess,
  createTask,
  updateTaskById,
  deleteTaskById
};
