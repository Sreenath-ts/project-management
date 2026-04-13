require('dotenv').config();
const {rollbackLastMigration} = require('../config/migrate');
const pool = require('../config/db');

async function main() {
  await rollbackLastMigration();
  await pool.end();
}

main()
  .then(() => {
    console.log('Migrations down completed.');
  })
  .catch((error) => {
    console.error('Migration down failed:', error);
    process.exit(1);
  });
