
const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');

// Health check endpoint
router.get('/', async (req, res) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || '1.0.0'
    };

    // Check database connection
    try {
      await pool.query('SELECT 1');
      health.database = 'connected';
    } catch (dbError) {
      health.database = 'disconnected';
      health.status = 'degraded';
      health.error = dbError.message;
    }

    // Check Redis connection if configured
    if (process.env.REDIS_URL) {
      health.cache = 'not_implemented';
    }

    // Check external APIs
    health.external_apis = {
      openai: process.env.OPENAI_API_KEY ? 'configured' : 'not_configured',
      facebook: process.env.FACEBOOK_CLIENT_ID ? 'configured' : 'not_configured',
      twitter: process.env.TWITTER_API_KEY ? 'configured' : 'not_configured'
    };

    const statusCode = health.status === 'healthy' ? 200 : 503;
    res.status(statusCode).json(health);

  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Readiness check
router.get('/ready', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({ status: 'ready' });
  } catch (error) {
    res.status(503).json({ status: 'not_ready', error: error.message });
  }
});

// Liveness check
router.get('/live', (req, res) => {
  res.status(200).json({ status: 'alive' });
});

module.exports = router;
