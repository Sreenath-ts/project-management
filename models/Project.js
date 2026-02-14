const pool = require('../config/db');

class Project {
  static async create({ name, description, created_by }) {
    try {
      const result = await pool.query(
        'INSERT INTO projects (name, description, created_by) VALUES ($1, $2, $3) RETURNING *',
        [name, description, created_by]
      );
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    try {
      const result = await pool.query(
        `SELECT p.*, u.name as creator_name 
         FROM projects p 
         LEFT JOIN users u ON p.created_by = u.id 
         WHERE p.id = $1`,
        [id]
      );
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async findAll() {
    try {
      const result = await pool.query(
        `SELECT p.*, u.name as creator_name 
         FROM projects p 
         LEFT JOIN users u ON p.created_by = u.id 
         ORDER BY p.created_at DESC`
      );
      
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async findByUserId(userId, isAdmin) {
    try {
      if (isAdmin) {
        // Admin can see all projects
        return await this.findAll();
      }

      // Members see only assigned projects
      const result = await pool.query(
        `SELECT DISTINCT p.*, u.name as creator_name 
         FROM projects p 
         LEFT JOIN users u ON p.created_by = u.id 
         INNER JOIN project_members pm ON p.id = pm.project_id 
         WHERE pm.user_id = $1 
         ORDER BY p.created_at DESC`,
        [userId]
      );
      
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    try {
      const result = await pool.query(
        'DELETE FROM projects WHERE id = $1 RETURNING *',
        [id]
      );
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async assignMember(projectId, userId) {
    try {
      const result = await pool.query(
        'INSERT INTO project_members (project_id, user_id) VALUES ($1, $2) ON CONFLICT (project_id, user_id) DO NOTHING RETURNING *',
        [projectId, userId]
      );
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async removeMember(projectId, userId) {
    try {
      const result = await pool.query(
        'DELETE FROM project_members WHERE project_id = $1 AND user_id = $2 RETURNING *',
        [projectId, userId]
      );
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async getMembers(projectId) {
    try {
      const result = await pool.query(
        `SELECT u.id, u.name, u.email, u.role, pm.assigned_at 
         FROM users u 
         INNER JOIN project_members pm ON u.id = pm.user_id 
         WHERE pm.project_id = $1 
         ORDER BY u.name`,
        [projectId]
      );
      
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async isMember(projectId, userId) {
    try {
      const result = await pool.query(
        'SELECT * FROM project_members WHERE project_id = $1 AND user_id = $2',
        [projectId, userId]
      );
      
      return result.rows.length > 0;
    } catch (error) {
      throw error;
    }
  }

  static async hasAccess(projectId, userId, userRole) {
    try {
      // Admins have access to all projects
      if (userRole === 'admin') {
        return true;
      }

      // Check if member is assigned to project
      return await this.isMember(projectId, userId);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Project;
