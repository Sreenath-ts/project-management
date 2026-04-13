const express = require('express');
require('dotenv').config();
const pool = require('./config/db');
const {runMigrations} = require('./config/migrate');
const logger = require('./config/logger');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/auth', require('./routes/auth'));
app.use('/projects', require('./routes/projects'));
app.use('/', require('./routes/tasks'));

app.use((req, res) => {
  res.status(404).json({ error: 'not found' });
});

app.use((err, req, res, next) => {
  logger.error('request_error', { error: err.message, path: req.path, method: req.method });
  res.status(500).json({ error: 'internal server error' });
});

async function startServer() {
  try {
    await runMigrations();
    const server = app.listen(PORT, () => {
      logger.info('server_started', { port: PORT });
    });

    const shutdown = async () => {
      logger.info('server_shutdown_signal');
      server.close(async () => {
        await pool.end();
        logger.info('server_stopped');
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (error) {
    logger.error('startup_failed', { error: error.message });
    process.exit(1);
  }
}

startServer();
