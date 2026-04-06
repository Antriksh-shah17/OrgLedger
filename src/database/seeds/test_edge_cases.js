/**
 * Seed: test_edge_cases
 * 
 * Creates edge case data for testing:
 * - Large transactions
 * - Rapid consecutive transactions
 * - Round amounts
 * - Various date ranges
 */

import User from '../../models/User.js';
import Record from '../../models/Record.js';

/**
 * Generate test data with edge cases
 */
const generateTestData = (userId) => {
  const records = [];
  const now = new Date();

  // Large transactions
  records.push({
    userId,
    amount: 999999.99,
    type: 'income',
    category: 'salary',
    date: new Date(now.setDate(now.getDate() - 1)),
    notes: 'Large income - edge case',
    isDeleted: false
  });

  // Very small amount
  records.push({
    userId,
    amount: 0.01,
    type: 'expense',
    category: 'other',
    date: new Date(now.setDate(now.getDate() - 2)),
    notes: 'Minimum transaction',
    isDeleted: false
  });

  // Round numbers
  const roundAmounts = [100, 500, 1000, 5000, 10000];
  roundAmounts.forEach((amount, i) => {
    records.push({
      userId,
      amount,
      type: i % 2 === 0 ? 'income' : 'expense',
      category: ['salary', 'rent', 'utilities', 'groceries', 'entertainment'][i % 5],
      date: new Date(now.setDate(now.getDate() - (3 + i))),
      notes: `Round amount test: ${amount}`,
      isDeleted: false
    });
  });

  // Rapid consecutive transactions (same day)
  const sameDay = new Date(now.setDate(now.getDate() - 8));
  for (let i = 0; i < 5; i++) {
    records.push({
      userId,
      amount: 100 + (i * 50),
      type: i % 2 === 0 ? 'income' : 'expense',
      category: ['groceries', 'entertainment', 'transport', 'healthcare', 'other'][i],
      date: sameDay,
      notes: `Rapid transaction ${i + 1}`,
      isDeleted: false
    });
  }

  // Transactions from various months (for quarterly analysis)
  const threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
  
  for (let month = 0; month < 3; month++) {
    const monthDate = new Date(threeMonthsAgo);
    monthDate.setMonth(monthDate.getMonth() + month);
    
    for (let day = 1; day <= 5; day++) {
      const txDate = new Date(monthDate);
      txDate.setDate(day);
      
      records.push({
        userId,
        amount: Math.floor(Math.random() * 5000) + 100,
        type: Math.random() > 0.5 ? 'income' : 'expense',
        category: ['salary', 'rent', 'utilities', 'groceries', 'entertainment', 'freelance', 'transport', 'healthcare'][
          Math.floor(Math.random() * 8)
        ],
        date: txDate,
        notes: `Historical data - ${monthDate.toLocaleDateString()}`,
        isDeleted: false
      });
    }
  }

  return records;
};

export default {
  seed: async () => {
    // Get all demo users
    const demoEmails = ['admin@test.com', 'analyst@test.com', 'viewer@test.com'];
    let totalCreated = 0;

    for (const email of demoEmails) {
      const user = await User.findOne({ email });
      if (!user) continue;

      // Check if test data already exists by counting edge case data
      const hasLargeTransaction = await Record.findOne({
        userId: user._id,
        amount: 999999.99
      });

      if (!hasLargeTransaction) {
        const testData = generateTestData(user._id);
        await Record.insertMany(testData);
        totalCreated += testData.length;
        console.log(`   ✅ Created ${testData.length} test records for ${user.name}`);
      } else {
        console.log(`   ℹ️  Test data already exists for ${user.name}`);
      }
    }

    if (totalCreated > 0) {
      console.log(`   📊 Total test records created: ${totalCreated}`);
    }
  }
};