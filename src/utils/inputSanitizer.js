import DOMPurify from 'isomorphic-dompurify';
import validator from 'validator';
import { logger } from '../config/logger.js';

// Input Sanitization and Validation Utilities
class InputSanitizer {
  // Sanitize HTML content to prevent XSS
  sanitizeHTML(input) {
    if (typeof input !== 'string') return input;

    try {
      const sanitized = DOMPurify.sanitize(input, {
        ALLOWED_TAGS: [], // No HTML tags allowed
        ALLOWED_ATTR: [], // No attributes allowed
        ALLOW_DATA_ATTR: false
      });

      return sanitized.trim();
    } catch (error) {
      logger.warn('HTML sanitization failed, falling back to basic escape', { error: error.message });
      return this.escapeHTML(input);
    }
  }

  // Basic HTML escaping
  escapeHTML(input) {
    if (typeof input !== 'string') return input;

    const htmlEscapes = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#x27;',
      '/': '&#x2F;'
    };

    return input.replace(/[&<>"'/]/g, (match) => htmlEscapes[match]);
  }

  // Sanitize user input for database storage
  sanitizeForDB(input) {
    if (typeof input !== 'string') return input;

    return this.sanitizeHTML(input)
      .replace(/[\x00-\x1F\x7F-\x9F]/g, '') // Remove control characters
      .trim();
  }

  // Validate email format
  isValidEmail(email) {
    if (!email || typeof email !== 'string') return false;

    const sanitized = this.sanitizeForDB(email);
    return validator.isEmail(sanitized, {
      allow_utf8_local_part: false,
      require_tld: true
    });
  }

  // Validate password strength
  validatePasswordStrength(password) {
    if (!password || typeof password !== 'string') {
      return { valid: false, errors: ['Password is required'] };
    }

    const errors = [];
    const sanitized = password.trim();

    // Length check
    if (sanitized.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    // Complexity checks
    if (!/(?=.*[a-z])/.test(sanitized)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (!/(?=.*[A-Z])/.test(sanitized)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (!/(?=.*\d)/.test(sanitized)) {
      errors.push('Password must contain at least one number');
    }

    if (!/(?=.*[@$!%*?&])/.test(sanitized)) {
      errors.push('Password must contain at least one special character');
    }

    // Check for common weak patterns
    const weakPatterns = [
      /^password/i,
      /^Analyst@123/,
      /^qwerty/i,
      /^admin/i,
      /^user/i
    ];

    if (weakPatterns.some(pattern => pattern.test(sanitized))) {
      errors.push('Password contains common weak patterns');
    }

    return {
      valid: errors.length === 0,
      errors,
      strength: this.calculatePasswordStrength(sanitized)
    };
  }

  // Calculate password strength score (0-100)
  calculatePasswordStrength(password) {
    let score = 0;

    // Length contribution
    score += Math.min(password.length * 4, 40);

    // Character variety
    const checks = [
      /[a-z]/,
      /[A-Z]/,
      /\d/,
      /[@$!%*?&]/
    ];

    score += checks.filter(regex => regex.test(password)).length * 15;

    // Bonus for length
    if (password.length >= 12) score += 10;
    if (password.length >= 16) score += 10;

    return Math.min(score, 100);
  }

  // Sanitize and validate user registration data
  sanitizeUserData(userData) {
    const sanitized = { ...userData };

    // Sanitize text fields
    if (sanitized.name) {
      sanitized.name = this.sanitizeForDB(sanitized.name);
      if (sanitized.name.length < 2) {
        throw new Error('Name must be at least 2 characters long');
      }
    }

    if (sanitized.email) {
      sanitized.email = this.sanitizeForDB(sanitized.email).toLowerCase();
      if (!this.isValidEmail(sanitized.email)) {
        throw new Error('Invalid email format');
      }
    }

    // Password validation
    if (sanitized.password) {
      const passwordValidation = this.validatePasswordStrength(sanitized.password);
      if (!passwordValidation.valid) {
        throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`);
      }
    }

    return sanitized;
  }

  // Sanitize financial record data
  sanitizeRecordData(recordData) {
    const sanitized = { ...recordData };

    // Sanitize text fields
    if (sanitized.category) {
      sanitized.category = this.sanitizeForDB(sanitized.category);
      if (sanitized.category.length > 50) {
        throw new Error('Category name too long (max 50 characters)');
      }
    }

    if (sanitized.notes) {
      sanitized.notes = this.sanitizeForDB(sanitized.notes);
      if (sanitized.notes.length > 500) {
        throw new Error('Notes too long (max 500 characters)');
      }
    }

    // Validate amount
    if (typeof sanitized.amount === 'string') {
      sanitized.amount = parseFloat(sanitized.amount);
    }

    if (isNaN(sanitized.amount) || sanitized.amount < 0) {
      throw new Error('Invalid amount');
    }

    // Validate type
    if (!['income', 'expense'].includes(sanitized.type)) {
      throw new Error('Invalid transaction type');
    }

    return sanitized;
  }

  // Check for suspicious input patterns
  detectSuspiciousInput(input) {
    if (typeof input !== 'string') return false;

    const suspiciousPatterns = [
      /<script/i,
      /javascript:/i,
      /on\w+\s*=/i,
      /<iframe/i,
      /<object/i,
      /<embed/i,
      /data:text\/html/i,
      /vbscript:/i,
      /onload\s*=/i,
      /onerror\s*=/i
    ];

    return suspiciousPatterns.some(pattern => pattern.test(input));
  }

  // Rate limiting helper for suspicious activity
  shouldThrottleRequest(input, userId) {
    if (this.detectSuspiciousInput(input)) {
      logger.warn('Suspicious input detected', {
        userId,
        inputLength: input.length,
        hasScriptTags: /<script/i.test(input)
      });
      return true;
    }
    return false;
  }
}

// Singleton instance
const inputSanitizer = new InputSanitizer();

export default inputSanitizer;