import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Joi from 'joi';
import db from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - firstName
 *               - lastName
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User email address
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 description: User password
 *               firstName:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *                 description: User first name
 *               lastName:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *                 description: User last name
 *               teamName:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 description: Optional team name
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 token:
 *                   type: string
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Validation error or user already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// Validation schemas
const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  firstName: Joi.string().min(2).max(50).required(),
  lastName: Joi.string().min(2).max(50).required(),
  teamName: Joi.string().min(2).max(100).optional()
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

// Register
router.post('/register', async (req, res) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { email, password, firstName, lastName, teamName } = value;

    // Check if user exists
    const [existingUsers] = await db.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create team if provided
    let teamId = null;
    if (teamName) {
      const [teamResult] = await db.execute(
        'INSERT INTO teams (name, created_by) VALUES (?, ?)',
        [teamName, null]
      );
      teamId = teamResult.insertId;
    }

    // Create user
    const [result] = await db.execute(
      'INSERT INTO users (email, password_hash, first_name, last_name, team_id, role) VALUES (?, ?, ?, ?, ?, ?)',
      [email, passwordHash, firstName, lastName, teamId, teamId ? 'admin' : 'contributor']
    );

    // Update team creator if team was created
    if (teamId) {
      await db.execute(
        'UPDATE teams SET created_by = ? WHERE id = ?',
        [result.insertId, teamId]
      );
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: result.insertId, email, teamId },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: result.insertId,
        email,
        firstName,
        lastName,
        teamId,
        role: teamId ? 'admin' : 'contributor'
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User email address
 *               password:
 *                 type: string
 *                 description: User password
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// Login
router.post('/login', async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { email, password } = value;

    // Find user
    const [users] = await db.execute(
      'SELECT id, email, password_hash, first_name, last_name, team_id, role FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    await db.execute(
      'UPDATE users SET last_login = NOW() WHERE id = ?',
      [user.id]
    );

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, teamId: user.team_id },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        teamId: user.team_id,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Get current user profile
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// Get current user
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const [users] = await db.execute(
      'SELECT id, email, first_name, last_name, team_id, role, avatar_url FROM users WHERE id = ?',
      [req.user.userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = users[0];
    res.json({
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      teamId: user.team_id,
      role: user.role,
      avatarUrl: user.avatar_url
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Refresh token
router.post('/refresh', authenticateToken, async (req, res) => {
  try {
    const token = jwt.sign(
      { userId: req.user.userId, email: req.user.email, teamId: req.user.teamId },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );

    res.json({ token });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// OAuth initiation endpoint
router.post('/oauth/initiate', async (req, res) => {
  try {
    const { provider } = req.body;

    const oauthConfigs = {
      facebook: {
        authUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
        clientId: process.env.FACEBOOK_APP_ID,
        scope: 'pages_manage_posts,pages_read_engagement'
      },
      twitter: {
        authUrl: 'https://twitter.com/i/oauth2/authorize',
        clientId: process.env.TWITTER_API_KEY,
        scope: 'tweet.read tweet.write users.read'
      }
    };

    const config = oauthConfigs[provider];
    if (!config) {
      return res.status(400).json({ error: 'Unsupported provider' });
    }

    const state = require('crypto').randomBytes(32).toString('hex');
    const authUrl = `${config.authUrl}?client_id=${config.clientId}&redirect_uri=${process.env.FRONTEND_URL}/auth/callback&scope=${config.scope}&response_type=code&state=${state}`;

    res.json({ authUrl, state });
  } catch (error) {
    res.status(500).json({ error: 'OAuth initiation failed' });
  }
});

// OAuth callback endpoint
router.post('/oauth/callback', async (req, res) => {
  try {
    const { code, state, provider } = req.body;

    // Exchange code for access token
    // Implementation depends on provider

    // Create user session
    const user = { id: 1, email: 'demo@example.com', provider };
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '24h' });

    res.json({
      user,
      tokens: {
        accessToken: token,
        refreshToken: 'refresh_token_here',
        expiresAt: Date.now() + 24 * 60 * 60 * 1000
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'OAuth callback failed' });
  }
});

export default router;