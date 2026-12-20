'use strict';

/**
 * Create or reset an administrator account.
 *
 * Usage:
 *   node scripts/create-admin.js <username> <password>
 *
 * Prefer running this on the server where the portfolio database lives.
 * The password must be at least 12 characters long.
 */
const db = require('../lib/db');

const [username, password] = process.argv.slice(2);

if (!username || !password) {
  console.error('Usage: node scripts/create-admin.js <username> <password>');
  process.exit(1);
}

try {
  const created = db.createAdmin(username, password);
  console.log(`Administrator "${created}" created. Sign in at /admin.`);
} catch (error) {
  console.error(`Could not create administrator: ${error.message}`);
  process.exit(1);
}
