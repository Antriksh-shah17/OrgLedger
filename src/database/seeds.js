/**
 * Seed System
 * 
 * Seeds are idempotent data population scripts that can be run independently
 * unlike migrations which track state and are applied in order
 */

import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Get available seed files
 */
const getSeedFiles = async () => {
  const seedsDir = path.join(__dirname, '../database/seeds');
  
  if (!fs.existsSync(seedsDir)) {
    fs.mkdirSync(seedsDir, { recursive: true });
    return [];
  }

  return fs.readdirSync(seedsDir)
    .filter(f => f.endsWith('.js') && !f.startsWith('_'))
    .sort();
};

/**
 * Load seed file
 */
const loadSeed = async (filename) => {
  const filepath = path.join(__dirname, '../database/seeds', filename);
  const module = await import(`file://${filepath}`);
  return module.default;
};

/**
 * Run specific seed
 */
export const runSeed = async (seedName) => {
  console.log(`\n🌱 Running seed: ${seedName}`);
  
  try {
    const seed = await loadSeed(seedName);
    
    if (seed.seed && typeof seed.seed === 'function') {
      await seed.seed();
      console.log(`✅ Seed completed: ${seedName}\n`);
    } else {
      console.error(`❌ Seed has no 'seed' function: ${seedName}\n`);
    }
  } catch (error) {
    console.error(`❌ Seed failed: ${seedName}`, error.message, '\n');
    throw error;
  }
};

/**
 * Run all seeds
 */
export const runAllSeeds = async () => {
  console.log('🌱 Starting database seeds...');
  
  const seedFiles = await getSeedFiles();
  
  if (seedFiles.length === 0) {
    console.log('ℹ️  No seeds found');
    return;
  }

  for (const filename of seedFiles) {
    try {
      await runSeed(filename);
    } catch (error) {
      console.error(`Failed to run seed: ${filename}`);
      throw error;
    }
  }

  console.log('✅ All seeds completed');
};

/**
 * List available seeds
 */
export const listSeeds = async () => {
  const seedFiles = await getSeedFiles();
  
  console.log('\n📋 Available Seeds:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  for (const filename of seedFiles) {
    console.log(`  • ${filename.replace('.js', '')}`);
  }
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
};

export default {
  runSeed,
  runAllSeeds,
  listSeeds
};