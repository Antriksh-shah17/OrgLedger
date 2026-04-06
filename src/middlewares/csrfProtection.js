import crypto from 'crypto';
import { logger } from '../config/logger.js';

// CSRF Protection Middleware
class CSRFProtection {
  constructor() {
    this.tokens = new Map(); // In production, use Redis
    this.tokenExpiry = 60 * 60 * 1000; // 1 hour
  }

  // Generate CSRF token
  generateToken(sessionId) {
    const token = crypto.randomBytes(32).toString('hex');
    const expiry = Date.now() + this.tokenExpiry;

    this.tokens.set(sessionId, {
      token,
      expiry
    });

    // Clean up expired tokens periodically
    this.cleanup();

    return token;
  }

  // Verify CSRF token
  verifyToken(sessionId, token) {
    const stored = this.tokens.get(sessionId);

    if (!stored) {
      logger.warn('CSRF token not found for session', { sessionId });
      return false;
    }

    if (Date.now() > stored.expiry) {
      this.tokens.delete(sessionId);
      logger.warn('CSRF token expired', { sessionId });
      return false;
    }

    if (!crypto.timingSafeEqual(
      Buffer.from(stored.token, 'hex'),
      Buffer.from(token, 'hex')
    )) {
      logger.warn('CSRF token mismatch', { sessionId });
      return false;
    }

    // Token is single-use, remove after verification
    this.tokens.delete(sessionId);
    return true;
  }

  // Middleware to add CSRF token to response
  csrfToken(req, res, next) {
    try {
      const sessionId = req.session?.id || req.user?.userId || 'anonymous';

      if (!sessionId || sessionId === 'anonymous') {
        return next();
      }

      const token = this.generateToken(sessionId);
      res.locals.csrfToken = token;

      // Add to response headers for AJAX requests
      res.set('X-CSRF-Token', token);

      next();
    } catch (error) {
      logger.error('CSRF token generation failed', { error: error.message });
      next();
    }
  }

  // Middleware to verify CSRF token
  csrfProtection(req, res, next) {
    // Skip CSRF check for safe methods
    const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
    if (safeMethods.includes(req.method)) {
      return next();
    }

    // Skip for API endpoints that use JWT (stateless)
    if (req.headers.authorization?.startsWith('Bearer ')) {
      return next();
    }

    try {
      const sessionId = req.session?.id || req.user?.userId;
      const token = req.headers['x-csrf-token'] ||
                   req.body._csrf ||
                   req.query._csrf;

      if (!sessionId) {
        logger.warn('CSRF check failed: no session ID', {
          ip: req.ip,
          method: req.method,
          url: req.originalUrl
        });
        return res.status(403).json({ message: 'CSRF validation failed' });
      }

      if (!token) {
        logger.warn('CSRF check failed: no token provided', {
          sessionId,
          ip: req.ip,
          method: req.method,
          url: req.originalUrl
        });
        return res.status(403).json({ message: 'CSRF token required' });
      }

      if (!this.verifyToken(sessionId, token)) {
        logger.warn('CSRF check failed: invalid token', {
          sessionId,
          ip: req.ip,
          method: req.method,
          url: req.originalUrl
        });
        return res.status(403).json({ message: 'CSRF validation failed' });
      }

      next();
    } catch (error) {
      logger.error('CSRF verification error', { error: error.message });
      res.status(500).json({ message: 'Server error during CSRF validation' });
    }
  }

  // Clean up expired tokens
  cleanup() {
    const now = Date.now();
    for (const [sessionId, data] of this.tokens.entries()) {
      if (now > data.expiry) {
        this.tokens.delete(sessionId);
      }
    }
  }

  // Get token for forms (for template rendering)
  getToken(sessionId) {
    const stored = this.tokens.get(sessionId);
    return stored && Date.now() <= stored.expiry ? stored.token : null;
  }
}

// Singleton instance
const csrfProtection = new CSRFProtection();

// Clean up expired tokens every 10 minutes
setInterval(() => {
  csrfProtection.cleanup();
}, 10 * 60 * 1000);

export default csrfProtection;