import { initDatabase } from '../config/database.js';

async function migrate() {
  try {
    await initDatabase();
    console.log('Migration completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
