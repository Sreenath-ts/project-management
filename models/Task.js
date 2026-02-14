const pool = require('../config/db');

class Task {
  // Valid status transitions
  static VALID_TRANSITIONS = {
    'todo': ['in_progress'],
    'in_progress': ['todo', 'done'],
    'done': []
  };

  static async create({ project_id, title, description, created_by }) {
    try {
      const result = await pool.query(
        'INSERT INTO tasks (project_id, title, description, created_by, status) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [project_id, title, description, created_by, 'todo']
      );
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    try {
      const result = await pool.query(
        `SELECT t.*, u.name as creator_name 
         FROM tasks t 
         LEFT JOIN users u ON t.created_by = u.id 
         WHERE t.id = $1`,
        [id]
      );
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async findByProjectId(projectId) {
    try {
      const result = await pool.query(
        `SELECT t.*, u.name as creator_name 
         FROM tasks t 
         LEFT JOIN users u ON t.created_by = u.id 
         WHERE t.project_id = $1 
         ORDER BY t.created_at DESC`,
        [projectId]
      );
      
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async updateStatus(id, newStatus) {
    try {
      // First, get the current status
      const currentTask = await this.findById(id);
      
      if (!currentTask) {
        throw new Error('Task not found');
      }

      const currentStatus = currentTask.status;

      // Validate transition
      if (!this.isValidTransition(currentStatus, newStatus)) {
        throw new Error(`Invalid status transition from '${currentStatus}' to '${newStatus}'`);
      }

      const result = await pool.query(
        'UPDATE tasks SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [newStatus, id]
      );
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static isValidTransition(currentStatus, newStatus) {
    // Same status is always valid (no change)
    if (currentStatus === newStatus) {
      return true;
    }

    const validNextStatuses = this.VALID_TRANSITIONS[currentStatus] || [];
    return validNextStatuses.includes(newStatus);
  }

  static async update(id, { title, description }) {
    try {
      const result = await pool.query(
        'UPDATE tasks SET title = $1, description = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
        [title, description, id]
      );
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    try {
      const result = await pool.query(
        'DELETE FROM tasks WHERE id = $1 RETURNING *',
        [id]
      );
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static getValidTransitions(currentStatus) {
    return this.VALID_TRANSITIONS[currentStatus] || [];
  }
}

module.exports = Task;
