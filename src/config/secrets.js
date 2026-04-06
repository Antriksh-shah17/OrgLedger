import crypto from 'crypto';
import { logger } from '../config/logger.js';

// Secure Secret Management System
class SecretManager {
  constructor() {
    this.encryptionKey = process.env.ENCRYPTION_KEY;
    this.algorithm = 'aes-256-gcm';
    this.keyLength = 32;
    this.ivLength = 16;
    this.tagLength = 16;

    if (!this.encryptionKey) {
      logger.warn('ENCRYPTION_KEY not set, using default (not recommended for production)');
      this.encryptionKey = 'default-encryption-key-32-chars!!!';
    }

    // Ensure key is proper length
    if (this.encryptionKey.length !== this.keyLength) {
      this.encryptionKey = crypto.createHash('sha256').update(this.encryptionKey).digest('hex').substring(0, this.keyLength);
    }
  }

  // Encrypt sensitive data
  encrypt(text) {
    try {
      const iv = crypto.randomBytes(this.ivLength);
      const cipher = crypto.createCipher(this.algorithm, this.encryptionKey);

      let encrypted = cipher.update(text, 'utf8', 'hex');
      encrypted += cipher.final('hex');

      const authTag = cipher.getAuthTag();

      // Return format: iv:authTag:encryptedData
      return iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted;
    } catch (error) {
      logger.error('Encryption failed', { error: error.message });
      throw new Error('Failed to encrypt data');
    }
  }

  // Decrypt sensitive data
  decrypt(encryptedText) {
    try {
      const parts = encryptedText.split(':');
      if (parts.length !== 3) {
        throw new Error('Invalid encrypted data format');
      }

      const iv = Buffer.from(parts[0], 'hex');
      const authTag = Buffer.from(parts[1], 'hex');
      const encrypted = parts[2];

      const decipher = crypto.createDecipher(this.algorithm, this.encryptionKey);
      decipher.setAuthTag(authTag);

      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      logger.error('Decryption failed', { error: error.message });
      throw new Error('Failed to decrypt data');
    }
  }

  // Get JWT secrets
  getJWTSecret() {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET environment variable is required');
    }
    return secret;
  }

  getJWTRefreshSecret() {
    const secret = process.env.JWT_REFRESH_SECRET || this.getJWTSecret() + '_refresh';
    return secret;
  }

  // Get database URI (can be encrypted if needed)
  getDatabaseURI() {
    const uri = process.env.MONGO_URI;
    if (!uri) {
      throw new Error('MONGO_URI environment variable is required');
    }
    return uri;
  }

  // Get SMTP credentials
  getSMTPCredentials() {
    return {
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    };
  }

  // Validate all required secrets are present
  validateSecrets() {
    const required = [
      'JWT_SECRET',
      'MONGO_URI',
      'ENCRYPTION_KEY'
    ];

    const missing = required.filter(key => !process.env[key]);

    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }

    logger.info('Secret validation completed successfully');
  }

  // Generate secure random tokens
  generateSecureToken(length = 32) {
    return crypto.randomBytes(length).toString('hex');
  }

  // Hash sensitive data (for security questions, etc.)
  hashSensitiveData(data) {
    return crypto.createHash('sha256').update(data + this.encryptionKey).digest('hex');
  }

  // Verify hashed sensitive data
  verifySensitiveData(data, hash) {
    const computedHash = this.hashSensitiveData(data);
    return crypto.timingSafeEqual(
      Buffer.from(computedHash, 'hex'),
      Buffer.from(hash, 'hex')
    );
  }
}

// Singleton instance
const secretManager = new SecretManager();

export default secretManager;