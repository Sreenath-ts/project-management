const pool = require('../config/db');
const bcrypt = require('bcryptjs');

class User {
  static async create({ email, password, name, role = 'member' }) {
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const result = await pool.query(
        'INSERT INTO users (email, password, name, role) VALUES ($1, $2, $3, $4) RETURNING id, email, name, role, created_at',
        [email, hashedPassword, name, role]
      );
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async findByEmail(email) {
    try {
      const result = await pool.query(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    try {
      const result = await pool.query(
        'SELECT id, email, name, role, created_at FROM users WHERE id = $1',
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
        'SELECT id, email, name, role, created_at FROM users ORDER BY name'
      );
      
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async findMembers() {
    try {
      const result = await pool.query(
        "SELECT id, email, name, role, created_at FROM users WHERE role = 'member' ORDER BY name"
      );
      
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async comparePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = User;
