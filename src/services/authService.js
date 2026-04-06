import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import speakeasy from "speakeasy";
import { logger } from "../config/logger.js";
import secretManager from "../config/secrets.js";
import inputSanitizer from "../utils/inputSanitizer.js";
import sessionManager from "../utils/sessionManager.js";

export const registerUser = async (data) => {
  try {
    logger.debug("Starting user registration", { email: data.email });

    // Sanitize and validate input
    const sanitizedData = inputSanitizer.sanitizeUserData(data);

    // Check password strength
    const passwordValidation = inputSanitizer.validatePasswordStrength(sanitizedData.password);
    if (!passwordValidation.valid) {
      throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`);
    }

    logger.debug("Hashing password for new user", { email: sanitizedData.email });
    const hashedPassword = await bcrypt.hash(sanitizedData.password, parseInt(process.env.BCRYPT_ROUNDS) || 12);

    // Check if user already exists
    const existingUser = await User.findOne({ email: sanitizedData.email });
    if (existingUser) {
      throw new Error("User already exists with this email");
    }

    logger.debug("Creating user in database", { email: sanitizedData.email });
    const user = await User.create({
      ...sanitizedData,
      password: hashedPassword,
      lastPasswordChange: new Date(),
      passwordExpiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) // 90 days
    });

    logger.info("User created successfully", { userId: user._id, email: user.email });
    return {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status
    };
  } catch (error) {
    logger.error("Error during user registration", {
      email: data.email,
      error: error.message
    });
    throw error;
  }
};

export const loginUser = async (email, password, ipAddress = '', userAgent = '') => {
  try {
    logger.debug("Processing login attempt", { email, ipAddress });

    // Sanitize input
    const sanitizedEmail = inputSanitizer.sanitizeForDB(email);

    const user = await User.findOne({ email: sanitizedEmail });

    if (!user) {
      logger.warn("Login attempt with non-existent email", { email: sanitizedEmail, ipAddress });
      throw new Error("Invalid credentials");
    }

    // Check if account is locked
    if (user.isLocked) {
      logger.warn("Login attempt on locked account", {
        email: sanitizedEmail,
        userId: user._id,
        ipAddress,
        lockUntil: user.lockUntil
      });
      throw new Error("Account is temporarily locked due to too many failed attempts");
    }

    // Check if account is active
    if (user.status !== "active") {
      logger.warn("Login attempt on inactive account", {
        email: sanitizedEmail,
        userId: user._id,
        status: user.status,
        ipAddress
      });
      throw new Error("Account is not active");
    }

    // Check password expiration
    if (user.passwordNeedsChange()) {
      logger.warn("Login attempt with expired password", {
        email: sanitizedEmail,
        userId: user._id,
        lastChange: user.lastPasswordChange
      });
      // Allow login but flag for password change
    }

    logger.debug("Comparing passwords", { email: sanitizedEmail });
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      // Increment failed attempts
      await user.incLoginAttempts();

      // Log failed attempt
      await User.findByIdAndUpdate(user._id, {
        $push: {
          loginAttempts: {
            timestamp: new Date(),
            ip: ipAddress,
            userAgent: userAgent,
            success: false
          }
        }
      });

      logger.warn("Login failed: invalid password", {
        email: sanitizedEmail,
        userId: user._id,
        failedAttempts: user.failedLoginAttempts + 1,
        ipAddress
      });

      throw new Error("Invalid credentials");
    }

    // Successful login - reset failed attempts and update login info
    await user.resetLoginAttempts();

    // Update user login tracking
    await User.findByIdAndUpdate(user._id, {
      $set: {
        lastLoginAt: new Date(),
        lastLoginIP: ipAddress
      },
      $push: {
        loginAttempts: {
          timestamp: new Date(),
          ip: ipAddress,
          userAgent: userAgent,
          success: true
        }
      }
    });

    // Generate JWT tokens
    logger.debug("Generating JWT tokens", { userId: user._id });

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
        sessionId: crypto.randomBytes(16).toString('hex')
      },
      secretManager.getJWTSecret(),
      { expiresIn: process.env.JWT_EXPIRE || "1h" }
    );

    const refreshToken = jwt.sign(
      { userId: user._id, type: 'refresh' },
      secretManager.getJWTRefreshSecret(),
      { expiresIn: process.env.JWT_REFRESH_EXPIRE || "7d" }
    );

    // Create session
    const deviceInfo = {
      userAgent: userAgent,
      ip: ipAddress,
      platform: 'web'
    };

    const session = sessionManager.createSession(user._id, deviceInfo, ipAddress);

    logger.info("User login successful", {
      userId: user._id,
      email: user.email,
      ipAddress,
      sessionId: session.sessionId
    });

    return {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        passwordExpiresAt: user.passwordExpiresAt,
        mfaEnabled: user.mfaEnabled
      },
      token,
      refreshToken,
      sessionId: session.sessionId
    };
  } catch (error) {
    logger.error("Error during user login", {
      email,
      error: error.message,
      ipAddress
    });
    throw error;
  }
};

// Logout user and blacklist token
export const logoutUser = async (userId, token, sessionId = null) => {
  try {
    logger.info("Processing user logout", { userId, sessionId });

    // Blacklist the JWT token
    if (token) {
      sessionManager.blacklistToken(token);
    }

    // Destroy session if provided
    if (sessionId) {
      sessionManager.destroySession(sessionId);
    }

    logger.info("User logged out successfully", { userId, sessionId });
    return { success: true, message: "Logged out successfully" };
  } catch (error) {
    logger.error("Error during user logout", {
      userId,
      sessionId,
      error: error.message
    });
    throw error;
  }
};

// Change user password with policy enforcement
export const changePassword = async (userId, currentPassword, newPassword) => {
  try {
    logger.info("Processing password change", { userId });

    const user = await User.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      logger.warn("Password change failed: invalid current password", { userId });
      throw new Error("Current password is incorrect");
    }

    // Validate new password strength
    const passwordValidation = inputSanitizer.validatePasswordStrength(newPassword);
    if (!passwordValidation.valid) {
      throw new Error(`New password validation failed: ${passwordValidation.errors.join(', ')}`);
    }

    // Check password history (prevent reuse of last 5 passwords)
    if (user.isPasswordReused(newPassword)) {
      throw new Error("New password cannot be the same as recently used passwords");
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, parseInt(process.env.BCRYPT_ROUNDS) || 12);

    // Update user with new password
    user.password = hashedNewPassword;
    user.addToPasswordHistory(user.password); // Add old password to history
    user.lastPasswordChange = new Date();
    user.passwordExpiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000); // 90 days expiry

    await user.save();

    // Force logout from all sessions
    sessionManager.destroyAllUserSessions(userId);

    logger.info("Password changed successfully", { userId });
    return {
      success: true,
      message: "Password changed successfully. Please login again.",
      passwordExpiresAt: user.passwordExpiresAt
    };
  } catch (error) {
    logger.error("Error during password change", {
      userId,
      error: error.message
    });
    throw error;
  }
};

// Get user sessions
export const getUserSessions = async (userId) => {
  try {
    return sessionManager.getUserActiveSessions(userId);
  } catch (error) {
    logger.error("Error getting user sessions", {
      userId,
      error: error.message
    });
    throw error;
  }
};

// Force logout from specific session
export const logoutSession = async (userId, sessionId) => {
  try {
    const session = sessionManager.getSession(sessionId);

    if (!session || session.userId !== userId) {
      throw new Error("Session not found or access denied");
    }

    sessionManager.destroySession(sessionId);

    logger.info("Session logged out", { userId, sessionId });
    return { success: true, message: "Session terminated" };
  } catch (error) {
    logger.error("Error during session logout", {
      userId,
      sessionId,
      error: error.message
    });
    throw error;
  }
};