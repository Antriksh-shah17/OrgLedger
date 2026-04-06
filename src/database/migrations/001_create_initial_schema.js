/**
 * Migration: 001_create_initial_schema
 * 
 * Creates base collections and indexes for Users, Records, and AuditLogs
 */

import User from '../../models/User.js';
import Record from '../../models/Record.js';
import FinancialAudit from '../../models/FinancialAudit.js';

export default {
  /**
   * Run migration (create collections and indexes)
   */
  up: async () => {
    // Create collections by accessing models (creates collections if they don't exist)
    await User.collection.createIndex({ email: 1 }, { unique: true });
    await User.collection.createIndex({ mfaSecret: 1 }, { sparse: true });
    await User.collection.createIndex({ loginAttempts: 1 });
    
    await Record.collection.createIndex({ userId: 1, date: -1 });
    await Record.collection.createIndex({ date: -1 });
    await Record.collection.createIndex({ category: 1 });
    await Record.collection.createIndex({ userId: 1, isDeleted: 1 });
    
    await FinancialAudit.collection.createIndex({ userId: 1, timestamp: -1 });
    await FinancialAudit.collection.createIndex({ timestamp: -1 });
    await FinancialAudit.collection.createIndex({ suspicious: 1 });
    await FinancialAudit.collection.createIndex({ previousHash: 1 }, { sparse: true });

    console.log('   Created collections with indexes');
  },

  /**
   * Rollback migration
   */
  down: async () => {
    await User.collection.dropIndex('email_1');
    await User.collection.dropIndex('mfaSecret_1');
    await User.collection.dropIndex('loginAttempts_1');
    
    await Record.collection.dropIndex('userId_1_date_-1');
    await Record.collection.dropIndex('date_-1');
    await Record.collection.dropIndex('category_1');
    await Record.collection.dropIndex('userId_1_isDeleted_1');
    
    await FinancialAudit.collection.dropIndex('userId_1_timestamp_-1');
    await FinancialAudit.collection.dropIndex('timestamp_-1');
    await FinancialAudit.collection.dropIndex('suspicious_1');
    await FinancialAudit.collection.dropIndex('previousHash_1');

    console.log('   Dropped indexes');
  }
};