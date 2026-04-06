/**
 * Migration: 002_create_demo_users
 * 
 * Creates demo accounts for testing and demonstration purposes
 */

import User from '../../models/User.js';
import bcrypt from 'bcryptjs';

const DEMO_USERS = [
  {
    email: 'admin@test.com',
    password: 'Admin@123',
    name: 'Admin User',
    role: 'admin',
    mfaEnabled: false,
    status: 'active'
  },
  {
    email: 'analyst@test.com',
    password: 'Analyst@123',
    name: 'Data Analyst',
    role: 'analyst',
    mfaEnabled: false,
    status: 'active'
  },
  {
    email: 'viewer@test.com',
    password: 'Viewer@Analyst@123',
    name: 'View Only User',
    role: 'viewer',
    mfaEnabled: false,
    status: 'active'
  }
];

export default {
  up: async () => {
    const existingUsers = await User.countDocuments();
    
    if (existingUsers === 0) {
      // Create demo users with hashed passwords
      for (const userData of DEMO_USERS) {
        const hashedPassword = await bcrypt.hash(userData.password, 12);
        
        await User.create({
          ...userData,
          password: hashedPassword,
          lastPasswordChange: new Date(),
          passwordExpiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) // 90 days
        });
      }
      console.log(`   Created ${DEMO_USERS.length} demo users`);
    } else {
      console.log('   Users already exist, skipping demo user creation');
    }
  },

  down: async () => {
    const emails = DEMO_USERS.map(u => u.email);
    const result = await User.deleteMany({ email: { $in: emails } });
    console.log(`   Deleted ${result.deletedCount} demo users`);
  }
};