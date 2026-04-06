import crypto from 'crypto';
import { logger } from '../config/logger.js';

// Session Management with Token Blacklisting
class SessionManager {
  constructor() {
    // In production, use Redis for token blacklist
    this.blacklistedTokens = new Set();
    this.activeSessions = new Map(); // sessionId -> session data
    this.tokenBlacklist = new Set(); // JWT tokens that are blacklisted
  }

  // Generate session ID
  generateSessionId() {
    return crypto.randomBytes(32).toString('hex');
  }

  // Create new session
  createSession(userId, deviceInfo = {}, ip = '') {
    const sessionId = this.generateSessionId();
    const session = {
      sessionId,
      userId,
      deviceInfo,
      ip,
      createdAt: new Date(),
      lastActivity: new Date(),
      isActive: true
    };

    this.activeSessions.set(sessionId, session);

    logger.info('Session created', {
      sessionId,
      userId,
      ip,
      deviceInfo: JSON.stringify(deviceInfo)
    });

    return session;
  }

  // Get session by ID
  getSession(sessionId) {
    return this.activeSessions.get(sessionId);
  }

  // Update session activity
  updateSessionActivity(sessionId) {
    const session = this.activeSessions.get(sessionId);
    if (session) {
      session.lastActivity = new Date();
      this.activeSessions.set(sessionId, session);
    }
  }

  // Destroy session (logout)
  destroySession(sessionId) {
    const session = this.activeSessions.get(sessionId);
    if (session) {
      session.isActive = false;
      session.destroyedAt = new Date();

      logger.info('Session destroyed', {
        sessionId,
        userId: session.userId,
        duration: session.destroyedAt - session.createdAt
      });

      this.activeSessions.delete(sessionId);
      return true;
    }
    return false;
  }

  // Destroy all sessions for a user (force logout everywhere)
  destroyAllUserSessions(userId) {
    const sessionsToDestroy = [];

    for (const [sessionId, session] of this.activeSessions.entries()) {
      if (session.userId === userId) {
        sessionsToDestroy.push(sessionId);
      }
    }

    sessionsToDestroy.forEach(sessionId => this.destroySession(sessionId));

    logger.info('All user sessions destroyed', {
      userId,
      sessionsDestroyed: sessionsToDestroy.length
    });

    return sessionsToDestroy.length;
  }

  // Blacklist JWT token
  blacklistToken(token) {
    this.tokenBlacklist.add(token);

    // In production, set expiry for the token
    // For now, we'll clean up periodically
    logger.debug('Token blacklisted', { tokenHash: crypto.createHash('sha256').update(token).digest('hex') });
  }

  // Check if token is blacklisted
  isTokenBlacklisted(token) {
    return this.tokenBlacklist.has(token);
  }

  // Clean up expired sessions (call periodically)
  cleanupExpiredSessions(maxAge = 24 * 60 * 60 * 1000) { // 24 hours
    const now = Date.now();
    const expiredSessions = [];

    for (const [sessionId, session] of this.activeSessions.entries()) {
      const age = now - session.lastActivity.getTime();
      if (age > maxAge) {
        expiredSessions.push(sessionId);
      }
    }

    expiredSessions.forEach(sessionId => this.destroySession(sessionId));

    if (expiredSessions.length > 0) {
      logger.info('Cleaned up expired sessions', { count: expiredSessions.length });
    }
  }

  // Get active sessions for a user
  getUserActiveSessions(userId) {
    const userSessions = [];

    for (const session of this.activeSessions.values()) {
      if (session.userId === userId && session.isActive) {
        userSessions.push({
          sessionId: session.sessionId,
          deviceInfo: session.deviceInfo,
          ip: session.ip,
          createdAt: session.createdAt,
          lastActivity: session.lastActivity
        });
      }
    }

    return userSessions;
  }

  // Middleware to check session validity
  sessionCheck = (req, res, next) => {
    const sessionId = req.headers['x-session-id'] || req.session?.id;

    if (!sessionId) {
      return next(); // Allow request without session
    }

    const session = this.getSession(sessionId);

    if (!session || !session.isActive) {
      logger.warn('Invalid session access attempt', {
        sessionId,
        ip: req.ip,
        userAgent: req.get('User-Agent')
      });
      return res.status(401).json({ message: 'Session expired or invalid' });
    }

    // Update activity
    this.updateSessionActivity(sessionId);

    // Attach session to request
    req.sessionData = session;
    next();
  }

  // Middleware to check blacklisted tokens
  tokenBlacklistCheck = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.substring(7); // Remove 'Bearer '

    if (this.isTokenBlacklisted(token)) {
      logger.warn('Blacklisted token used', {
        ip: req.ip,
        userAgent: req.get('User-Agent')
      });
      return res.status(401).json({ message: 'Token has been revoked' });
    }

    next();
  }
}

// Singleton instance
const sessionManager = new SessionManager();

// Periodic cleanup
setInterval(() => {
  sessionManager.cleanupExpiredSessions();
}, 60 * 60 * 1000); // Every hour

export default sessionManager;