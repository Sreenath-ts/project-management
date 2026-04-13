const fs = require('fs');
const path = require('path');
const pool = require('./db');
const logger = require('./logger');

async function runMigrations() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const migrationsDir = path.join(__dirname, '..', 'migrations');
  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.up.sql'))
    .sort();

  for (const file of files) {
    const version = file.replace('.up.sql', '');
    const exists = await pool.query('SELECT 1 FROM schema_migrations WHERE version = $1', [version]);
    if (exists.rows.length > 0) continue;

    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    await pool.query('BEGIN');
    try {
      await pool.query(sql);
      await pool.query('INSERT INTO schema_migrations(version) VALUES($1)', [version]);
      await pool.query('COMMIT');
      logger.info('migration_applied', { version });
    } catch (error) {
      await pool.query('ROLLBACK');
      throw error;
    }
  }
}

async function rollbackLastMigration() {
  const migrationsDir = path.join(__dirname, '..', 'migrations');

  // get last applied migration
  const result = await pool.query(
    'SELECT version FROM schema_migrations ORDER BY applied_at DESC LIMIT 1'
  );

  if (result.rows.length === 0) {
    logger.info('no_migrations_to_rollback');
    return;
  }

  const version = result.rows[0].version;
  const downFile = `${version}.down.sql`;
  const downPath = path.join(migrationsDir, downFile);

  if (!fs.existsSync(downPath)) {
    throw new Error(`Down migration not found for ${version}`);
  }

  const sql = fs.readFileSync(downPath, 'utf8');

  await pool.query('BEGIN');
  try {
    await pool.query(sql);
    await pool.query('DELETE FROM schema_migrations WHERE version = $1', [version]);
    await pool.query('COMMIT');

    logger.info('migration_rolled_back', { version });
  } catch (error) {
    await pool.query('ROLLBACK');
    throw error;
  }
}

module.exports = {runMigrations,rollbackLastMigration};
