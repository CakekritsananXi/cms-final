
const crypto = require('crypto');

// Encryption configuration
const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 16; // 128 bits
const TAG_LENGTH = 16; // 128 bits

// Generate encryption key from environment variable
const getEncryptionKey = () => {
  const key = process.env.ENCRYPTION_KEY;
  if (!key) {
    throw new Error('ENCRYPTION_KEY environment variable is required');
  }
  
  // Hash the key to ensure it's exactly 32 bytes
  return crypto.createHash('sha256').update(key).digest();
};

// Encrypt sensitive data
const encrypt = (text) => {
  if (!text || typeof text !== 'string') {
    throw new Error('Invalid data to encrypt');
  }

  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipher(ALGORITHM, key);
  cipher.setAAD(Buffer.from('social-media-dashboard', 'utf8'));

  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const tag = cipher.getAuthTag();
  
  // Combine IV, tag, and encrypted data
  return iv.toString('hex') + ':' + tag.toString('hex') + ':' + encrypted;
};

// Decrypt sensitive data
const decrypt = (encryptedData) => {
  if (!encryptedData || typeof encryptedData !== 'string') {
    throw new Error('Invalid encrypted data');
  }

  try {
    const parts = encryptedData.split(':');
    if (parts.length !== 3) {
      throw new Error('Invalid encrypted data format');
    }

    const key = getEncryptionKey();
    const iv = Buffer.from(parts[0], 'hex');
    const tag = Buffer.from(parts[1], 'hex');
    const encrypted = parts[2];

    const decipher = crypto.createDecipher(ALGORITHM, key);
    decipher.setAAD(Buffer.from('social-media-dashboard', 'utf8'));
    decipher.setAuthTag(tag);

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    throw new Error('Failed to decrypt data: ' + error.message);
  }
};

// Encrypt sensitive fields in database operations
const encryptSensitiveFields = (data, sensitiveFields = []) => {
  const encrypted = { ...data };
  
  sensitiveFields.forEach(field => {
    if (encrypted[field] && typeof encrypted[field] === 'string') {
      encrypted[field] = encrypt(encrypted[field]);
    }
  });
  
  return encrypted;
};

// Decrypt sensitive fields from database results
const decryptSensitiveFields = (data, sensitiveFields = []) => {
  if (!data) return data;
  
  const decrypted = Array.isArray(data) ? [...data] : { ...data };
  
  const processItem = (item) => {
    const processed = { ...item };
    sensitiveFields.forEach(field => {
      if (processed[field] && typeof processed[field] === 'string') {
        try {
          processed[field] = decrypt(processed[field]);
        } catch (error) {
          console.error(`Failed to decrypt field ${field}:`, error);
          // Keep original value if decryption fails
        }
      }
    });
    return processed;
  };
  
  if (Array.isArray(data)) {
    return data.map(processItem);
  } else {
    return processItem(data);
  }
};

// Hash passwords securely
const hashPassword = async (password) => {
  const bcrypt = require('bcryptjs');
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

// Verify password hash
const verifyPassword = async (password, hash) => {
  const bcrypt = require('bcryptjs');
  return await bcrypt.compare(password, hash);
};

// Generate secure random tokens
const generateSecureToken = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

// Middleware to encrypt request data
const encryptionMiddleware = (sensitiveFields = []) => {
  return (req, res, next) => {
    if (req.body && typeof req.body === 'object') {
      req.body = encryptSensitiveFields(req.body, sensitiveFields);
    }
    next();
  };
};

module.exports = {
  encrypt,
  decrypt,
  encryptSensitiveFields,
  decryptSensitiveFields,
  hashPassword,
  verifyPassword,
  generateSecureToken,
  encryptionMiddleware
};
