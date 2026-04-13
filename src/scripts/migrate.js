require('dotenv').config();
const {runMigrations} = require('../config/migrate');
const pool = require('../config/db');

async function main() {
  await runMigrations();
  await pool.end();
}

main()
  .then(() => {
    console.log('Migrations completed.');
  })
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
  });
