import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Record from '../models/Record.js';

dotenv.config();

const testUsers = [
  { name: 'Admin', email: 'admin@test.com', password: 'Admin@123', role: 'admin' },
  { name: 'Analyst', email: 'analyst@test.com', password: 'Analyst@123', role: 'analyst' },
  { name: 'Viewer', email: 'viewer@test.com', password: 'Viewer@123', role: 'viewer' },
];

const incomeCategories = ['Salary', 'Interest', 'Bonus', 'Investment', 'Freelance', 'Gift', 'Refund'];
const expenseCategories = ['Food', 'Rent', 'Utilities', 'Transport', 'Shopping', 'Healthcare', 'Entertainment'];
const notes = [
  'Monthly budget',
  'Office supplies',
  'Rent payment',
  'Receive bonus',
  'Family support',
  'Subscription renewal',
  'Year-end payout',
  'Coffee meeting',
  'Gym membership',
  'Tax adjustment',
];

const randomChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];

const runSeed = async () => {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI not set');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected for seed');

  for (const u of testUsers) {
    let user = await User.findOne({ email: u.email });
    if (!user) {
      const hashedPassword = await bcrypt.hash(u.password, 10);
      user = await User.create({ ...u, password: hashedPassword });
      console.log(`Created user ${u.email} (${u.role})`);
    } else {
      console.log(`User already exists: ${u.email}`);
    }

    const existingCount = await Record.countDocuments({ userId: user._id, isDeleted: false });
    const target = 10;
    if (existingCount >= target) {
      console.log(`Already has ${existingCount} records for ${u.email}, skipping`);
      continue;
    }

    const toAdd = target - existingCount;
    const toSave = [];

    for (let i = 0; i < toAdd; i += 1) {
      const type = Math.random() < 0.45 ? 'income' : 'expense';
      const category = type === 'income' ? randomChoice(incomeCategories) : randomChoice(expenseCategories);
      const amount = type === 'income'
        ? Number((Math.random() * 4500 + 200).toFixed(2))
        : Number((Math.random() * 1200 + 10).toFixed(2));
      const createdDate = new Date(Date.now() - Math.floor(Math.random() * 60) * 24 * 60 * 60 * 1000);
      const note = randomChoice(notes);

      toSave.push({ userId: user._id, amount, type, category, date: createdDate, notes: note });
    }

    await Record.insertMany(toSave);
    console.log(`Added ${toAdd} record(s) for ${u.email}`);
  }

  await mongoose.connection.close();
  console.log('Seed complete');
  process.exit(0);
};

runSeed().catch((err) => {
  console.error('Seed error', err);
  process.exit(1);
});