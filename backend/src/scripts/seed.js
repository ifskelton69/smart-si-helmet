const { connectDatabase } = require('../config/db');
const { seedDatabase } = require('../services/seedService');
const logger = require('../utils/logger');

async function run() {
  await connectDatabase();
  await seedDatabase();
  logger.info('Seed completed.');
  process.exit(0);
}

run().catch((err) => {
  logger.error(err.message);
  process.exit(1);
});
