require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

async function main() {
  const seedPath = path.join(__dirname, '..', 'seeds', 'seed.sql');
  const seedSql = fs.readFileSync(seedPath, 'utf8');
  await pool.query(seedSql);
  await pool.end();
}

main()
  .then(() => {
    console.log('Seed completed.');
  })
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exit(1);
  });
