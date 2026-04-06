/**
 * Database Initialization
 * 
 * Called on application startup to ensure migrations are run
 */

import { runMigrations } from './migrations.js';
import { runAllSeeds } from './seeds.js';

/**
 * Initialize database (run migrations)
 * Called on app startup if AUTO_MIGRATE is enabled
 */
export const initializeDatabase = async (options = {}) => {
  const { 
    runMigrations: doMigrate = true,
    runSeeds: doSeeds = false,
    verbose = true
  } = options;

  try {
    if (doMigrate) {
      if (verbose) console.log('📦 Running database migrations...');
      await runMigrations();
    }

    if (doSeeds) {
      if (verbose) console.log('🌱 Running database seeds...');
      await runAllSeeds();
    }

    if (verbose) console.log('✅ Database initialization complete\n');
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    throw error;
  }
};

export default {
  initializeDatabase
};