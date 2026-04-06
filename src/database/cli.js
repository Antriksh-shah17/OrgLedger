/**
 * Database Management CLI
 * 
 * Usage:
 *   npm run db:migrate          - Run pending migrations
 *   npm run db:rollback         - Rollback last migration batch
 *   npm run db:seed             - Run all seeds
 *   npm run db:seed:sample      - Run specific seed
 *   npm run db:reset            - Reset database (drop all data)
 *   npm run db:status           - Show migration status
 *   npm run db:setup            - Run migrations + seeds (initial setup)
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import database functions
import { runMigrations, rollbackMigrations, getMigrationStatus } from './migrations.js';
import { runSeed, runAllSeeds, listSeeds } from './seeds.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/finance-backend';

/**
 * Connect to MongoDB
 */
const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

/**
 * Disconnect from MongoDB
 */
const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Disconnection failed:', error.message);
  }
};

/**
 * Reset entire database
 */
const resetDatabase = async () => {
  try {
    console.log('🗑️  WARNING: This will delete ALL data!');
    
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
    
    console.log('✅ Database reset complete');
  } catch (error) {
    console.error('❌ Reset failed:', error.message);
    throw error;
  }
};

/**
 * Complete setup (migrations + seeds)
 */
const setupDatabase = async () => {
  try {
    console.log('\n🚀 Starting complete database setup...\n');
    
    await runMigrations();
    console.log('');
    await runAllSeeds();
    
    console.log('\n✅ Database setup complete!\n');
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    throw error;
  }
};

/**
 * Main CLI
 */
const main = async () => {
  const command = process.argv[2];
  const args = process.argv.slice(3);

  await connectDB();

  try {
    switch (command) {
      case 'migrate':
      case 'migrations':
        await runMigrations();
        break;

      case 'rollback':
        const steps = parseInt(args[0] || '1');
        await rollbackMigrations(steps);
        break;

      case 'seed':
        if (args.length > 0) {
          await runSeed(`${args[0]}.js`);
        } else {
          await runAllSeeds();
        }
        break;

      case 'reset':
        await resetDatabase();
        await runMigrations();
        await runAllSeeds();
        break;

      case 'status':
        await getMigrationStatus();
        await listSeeds();
        break;

      case 'setup':
        await setupDatabase();
        break;

      case 'list-seeds':
        await listSeeds();
        break;

      default:
        console.log(`
╔════════════════════════════════════════════════════════════════╗
║            Database Management CLI                             ║
╚════════════════════════════════════════════════════════════════╝

Commands:
  migrate              Run pending migrations
  rollback [steps]     Rollback last migration batch(es)
  seed [name]          Run all seeds or specific seed
  reset                Reset database and re-run migrations + seeds
  setup                Complete setup (migrations + seeds)
  status               Show migration status and available seeds
  list-seeds           List available seeds

Examples:
  npm run db:migrate
  npm run db:rollback 2
  npm run db:seed
  npm run db:seed sample_financial_data
  npm run db:reset
  npm run db:setup
        `);
    }
  } catch (error) {
    console.error('❌ Command failed:', error.message);
    process.exit(1);
  } finally {
    await disconnectDB();
  }
};

main();