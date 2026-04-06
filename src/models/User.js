import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["viewer", "analyst", "admin"],
    default: "viewer"
  },
  status: {
    type: String,
    enum: ["active", "inactive", "locked"],
    default: "active"
  },

  // Account Lockout Protection
  failedLoginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date },
  lastFailedLogin: { type: Date },

  // Password Policies
  passwordHistory: [{ type: String }], // Array of previous password hashes
  passwordExpiresAt: { type: Date },
  lastPasswordChange: { type: Date, default: Date.now },

  // Multi-Factor Authentication
  mfaEnabled: { type: Boolean, default: false },
  mfaSecret: { type: String }, // TOTP secret
  mfaBackupCodes: [{ type: String }], // Backup recovery codes

  // Security Tracking
  lastLoginAt: { type: Date },
  lastLoginIP: { type: String },
  loginAttempts: [{
    timestamp: { type: Date, default: Date.now },
    ip: String,
    userAgent: String,
    success: { type: Boolean, default: false }
  }],

  // Security Settings
  securityQuestions: [{
    question: String,
    answer: String // Hashed
  }],

  // Session Management
  activeSessions: [{
    sessionId: String,
    deviceInfo: String,
    ip: String,
    createdAt: { type: Date, default: Date.now },
    expiresAt: Date
  }]
}, { timestamps: true });

// Virtual for account lock
userSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Method to increment failed login attempts
userSchema.methods.incLoginAttempts = function() {
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: { lockUntil: 1 },
      $set: { failedLoginAttempts: 1, lastFailedLogin: new Date() }
    });
  }

  const updates = { $inc: { failedLoginAttempts: 1 }, $set: { lastFailedLogin: new Date() } };

  // Lock account after 5 failed attempts for 2 hours
  if (this.failedLoginAttempts + 1 >= 5 && !this.isLocked) {
    updates.$set.lockUntil = Date.now() + 2 * 60 * 60 * 1000; // 2 hours
  }

  return this.updateOne(updates);
};

// Method to reset failed login attempts
userSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $unset: { failedLoginAttempts: 1, lockUntil: 1, lastFailedLogin: 1 },
    $set: { lastLoginAt: new Date(), lastLoginIP: this.lastLoginIP }
  });
};

// Method to check password history (prevent reuse)
userSchema.methods.isPasswordReused = function(newPassword) {
  if (!this.passwordHistory || this.passwordHistory.length === 0) return false;

  for (const oldHash of this.passwordHistory) {
    if (bcrypt.compareSync(newPassword, oldHash)) {
      return true;
    }
  }
  return false;
};

// Method to add password to history
userSchema.methods.addToPasswordHistory = function(password) {
  const maxHistory = 5; // Keep last 5 passwords
  this.passwordHistory = this.passwordHistory || [];
  this.passwordHistory.unshift(password); // Add to beginning

  if (this.passwordHistory.length > maxHistory) {
    this.passwordHistory = this.passwordHistory.slice(0, maxHistory);
  }
};

// Method to check if password needs to change
userSchema.methods.passwordNeedsChange = function() {
  if (!this.passwordExpiresAt) return false;
  return this.passwordExpiresAt < new Date();
};

export default mongoose.model("User", userSchema);