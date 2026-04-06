/**
 * Database Migration System
 * 
 * Migrations are applied in order and track which ones have been run
 * Each migration has:
 * - up: function to apply the migration
 * - down: function to revert the migration
 */

import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create migration tracking collection
const migrationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    appliedAt: { type: Date, default: Date.now },
    batch: Number
  },
  { collection: 'migrations' }
);

const Migration = mongoose.model('Migration', migrationSchema);

/**
 * Get list of applied migrations
 */
const getAppliedMigrations = async () => {
  try {
    const migrations = await Migration.find().sort({ batch: 1, appliedAt: 1 });
    return migrations.map(m => m.name);
  } catch (error) {
    return [];
  }
};

/**
 * Get list of migration files
 */
const getMigrationFiles = async () => {
  const migrationsDir = path.join(__dirname, '../database/migrations');
  
  if (!fs.existsSync(migrationsDir)) {
    fs.mkdirSync(migrationsDir, { recursive: true });
    return [];
  }

  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.js'))
    .sort();
  
  return files;
};

/**
 * Load migration file
 */
const loadMigration = async (filename) => {
  const filepath = path.join(__dirname, '../database/migrations', filename);
  const module = await import(`file://${filepath}`);
  return module.default;
};

/**
 * Run pending migrations
 */
export const runMigrations = async () => {
  console.log('🔄 Starting database migrations...');

  const migrationFiles = await getMigrationFiles();
  const appliedMigrations = await getAppliedMigrations();
  const pendingMigrations = migrationFiles.filter(f => !appliedMigrations.includes(f));

  if (pendingMigrations.length === 0) {
    console.log('✅ No pending migrations');
    return;
  }

  const latestBatch = await Migration.findOne().sort({ batch: -1 });
  const nextBatch = (latestBatch?.batch || 0) + 1;

  for (const filename of pendingMigrations) {
    try {
      console.log(`⬆️  Migrating: ${filename}`);
      const migration = await loadMigration(filename);

      if (migration.up && typeof migration.up === 'function') {
        await migration.up();
      }

      await Migration.create({ name: filename, batch: nextBatch });
      console.log(`✅ Migrated: ${filename}`);
    } catch (error) {
      console.error(`❌ Migration failed: ${filename}`, error.message);
      throw error;
    }
  }

  console.log('✅ All migrations completed');
};

/**
 * Rollback last batch of migrations
 */
export const rollbackMigrations = async (steps = 1) => {
  console.log(`🔙 Rolling back ${steps} batch(es)...`);

  const latestBatch = await Migration.findOne().sort({ batch: -1 });
  if (!latestBatch) {
    console.log('✅ No migrations to rollback');
    return;
  }

  const batchesToRollback = latestBatch.batch - steps + 1;
  const migrationsToRollback = await Migration.find({ batch: { $gte: batchesToRollback } }).sort({ batch: -1, appliedAt: -1 });

  for (const record of migrationsToRollback) {
    try {
      console.log(`⬇️  Rolling back: ${record.name}`);
      const migration = await loadMigration(record.name);

      if (migration.down && typeof migration.down === 'function') {
        await migration.down();
      }

      await Migration.deleteOne({ _id: record._id });
      console.log(`✅ Rolled back: ${record.name}`);
    } catch (error) {
      console.error(`❌ Rollback failed: ${record.name}`, error.message);
      throw error;
    }
  }

  console.log('✅ Rollback completed');
};

/**
 * Get migration status
 */
export const getMigrationStatus = async () => {
  const migrationFiles = await getMigrationFiles();
  const appliedMigrations = await getAppliedMigrations();

  console.log('\n📊 Migration Status:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  for (const filename of migrationFiles) {
    const status = appliedMigrations.includes(filename) ? '✅' : '⏳';
    console.log(`${status} ${filename}`);
  }

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
};

export default {
  runMigrations,
  rollbackMigrations,
  getMigrationStatus,
  Migration
};