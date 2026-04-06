/**
 * Seed: sample_financial_data
 * 
 * Populates sample financial records for demo accounts
 */

import User from '../../models/User.js';
import Record from '../../models/Record.js';

const SAMPLE_RECORDS = [
  // Admin user records
  {
    email: 'admin@test.com',
    records: [
      { amount: 5000, type: 'income', category: 'salary', description: 'Monthly salary' },
      { amount: 1200, type: 'expense', category: 'rent', description: 'Apartment rent' },
      { amount: 450, type: 'expense', category: 'utilities', description: 'Electricity and water' },
      { amount: 300, type: 'expense', category: 'groceries', description: 'Weekly groceries' },
      { amount: 800, type: 'expense', category: 'entertainment', description: 'Movies and dining' },
      { amount: 2000, type: 'income', category: 'freelance', description: 'Freelance project' },
      { amount: 150, type: 'expense', category: 'transport', description: 'Gas and parking' },
      { amount: 500, type: 'income', category: 'investment', description: 'Dividend income' },
      { amount: 200, type: 'expense', category: 'healthcare', description: 'Doctor visit' },
      { amount: 1500, type: 'expense', category: 'other', description: 'Travel expenses' }
    ]
  },
  // Analyst user records
  {
    email: 'analyst@test.com',
    records: [
      { amount: 4500, type: 'income', category: 'salary', description: 'Monthly salary' },
      { amount: 1000, type: 'expense', category: 'rent', description: 'Apartment rent' },
      { amount: 350, type: 'expense', category: 'utilities', description: 'Utilities' },
      { amount: 250, type: 'expense', category: 'groceries', description: 'Food shopping' },
      { amount: 600, type: 'expense', category: 'entertainment', description: 'Entertainment' },
      { amount: 1500, type: 'income', category: 'freelance', description: 'Side project' },
      { amount: 100, type: 'expense', category: 'transport', description: 'Public transit' },
      { amount: 300, type: 'income', category: 'investment', description: 'Investment gains' },
      { amount: 150, type: 'expense', category: 'healthcare', description: 'Health insurance' },
      { amount: 800, type: 'expense', category: 'other', description: 'Miscellaneous' }
    ]
  },
  // Viewer user records
  {
    email: 'viewer@test.com',
    records: [
      { amount: 3500, type: 'income', category: 'salary', description: 'Monthly salary' },
      { amount: 800, type: 'expense', category: 'rent', description: 'Room rent' },
      { amount: 200, type: 'expense', category: 'utilities', description: 'Utilities' },
      { amount: 200, type: 'expense', category: 'groceries', description: 'groceries' },
      { amount: 400, type: 'expense', category: 'entertainment', description: 'Entertainment' },
      { amount: 1000, type: 'income', category: 'freelance', description: 'Freelance work' },
      { amount: 80, type: 'expense', category: 'transport', description: 'Transport' },
      { amount: 150, type: 'income', category: 'investment', description: 'Interest income' },
      { amount: 80, type: 'expense', category: 'healthcare', description: 'Health' },
      { amount: 300, type: 'expense', category: 'other', description: 'Other expenses' }
    ]
  }
];

export default {
  seed: async () => {
    let createdRecords = 0;

    for (const userGroup of SAMPLE_RECORDS) {
      const user = await User.findOne({ email: userGroup.email });

      if (!user) {
        console.log(`   ⚠️  User not found: ${userGroup.email}`);
        continue;
      }

      // Check if records already exist to prevent duplicates
      const existingCount = await Record.countDocuments({ userId: user._id });

      if (existingCount === 0) {
        // Create records with dates spread over the past 3 months
        const recordsToCreate = userGroup.records.map((record, index) => {
          const daysAgo = Math.floor(Math.random() * 90);
          const date = new Date();
          date.setDate(date.getDate() - daysAgo);

          return {
            userId: user._id,
            amount: record.amount,
            type: record.type,
            category: record.category,
            date,
            notes: record.description,
            isDeleted: false
          };
        });

        await Record.insertMany(recordsToCreate);
        createdRecords += recordsToCreate.length;
        console.log(`   ✅ Created ${recordsToCreate.length} records for ${user.name}`);
      } else {
        console.log(`   ℹ️  Records already exist for ${user.name}, skipping`);
      }
    }

    if (createdRecords > 0) {
      console.log(`   📊 Total records created: ${createdRecords}`);
    }
  }
};