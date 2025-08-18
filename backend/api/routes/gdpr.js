
const express = require('express');
const router = express.Router();
const { GDPRConsentManager, DataSubjectRights, DataRetentionPolicy } = require('../middleware/gdpr');
const { authenticateToken } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

// Rate limiting for GDPR endpoints
const gdprLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs
  message: { error: 'Too many GDPR requests, please try again later.' }
});

// Consent management endpoints
router.post('/consent/record', gdprLimiter, authenticateToken, async (req, res) => {
  try {
    const { cookies, dataProcessing, marketing } = req.body;
    
    const consentData = {
      cookies,
      dataProcessing,
      marketing,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    };
    
    const result = await GDPRConsentManager.recordConsent(req.user.id, consentData);
    
    res.json({
      success: true,
      consent: result,
      message: 'Consent recorded successfully'
    });
  } catch (error) {
    console.error('Error recording consent:', error);
    res.status(500).json({ error: 'Failed to record consent' });
  }
});

router.get('/consent/status', authenticateToken, async (req, res) => {
  try {
    const status = await GDPRConsentManager.getConsentStatus(req.user.id);
    res.json(status);
  } catch (error) {
    console.error('Error getting consent status:', error);
    res.status(500).json({ error: 'Failed to get consent status' });
  }
});

router.put('/consent/update', gdprLimiter, authenticateToken, async (req, res) => {
  try {
    const { cookies, dataProcessing, marketing } = req.body;
    
    const consentData = {
      cookies,
      dataProcessing,
      marketing,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    };
    
    const result = await GDPRConsentManager.updateConsent(req.user.id, consentData);
    
    res.json({
      success: true,
      consent: result,
      message: 'Consent updated successfully'
    });
  } catch (error) {
    console.error('Error updating consent:', error);
    res.status(500).json({ error: 'Failed to update consent' });
  }
});

router.post('/consent/withdraw', gdprLimiter, authenticateToken, async (req, res) => {
  try {
    const result = await GDPRConsentManager.withdrawConsent(req.user.id);
    
    res.json({
      success: true,
      withdrawal: result,
      message: 'Consent withdrawn successfully. Data deletion process initiated.'
    });
  } catch (error) {
    console.error('Error withdrawing consent:', error);
    res.status(500).json({ error: 'Failed to withdraw consent' });
  }
});

// Data subject rights endpoints
router.get('/data/export', gdprLimiter, authenticateToken, async (req, res) => {
  try {
    const exportResult = await DataSubjectRights.exportUserData(req.user.id);
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="user_data_${req.user.id}.json"`);
    
    res.json(exportResult);
  } catch (error) {
    console.error('Error exporting user data:', error);
    res.status(500).json({ error: 'Failed to export user data' });
  }
});

router.post('/data/rectify', gdprLimiter, authenticateToken, async (req, res) => {
  try {
    const corrections = req.body;
    const result = await DataSubjectRights.rectifyUserData(req.user.id, corrections);
    
    res.json({
      success: true,
      result,
      message: 'Data rectification completed'
    });
  } catch (error) {
    console.error('Error rectifying user data:', error);
    res.status(500).json({ error: 'Failed to rectify user data' });
  }
});

router.delete('/data/erase', gdprLimiter, authenticateToken, async (req, res) => {
  try {
    const { retainLegal = false } = req.body;
    const result = await DataSubjectRights.eraseUserData(req.user.id, retainLegal);
    
    res.json({
      success: true,
      result,
      message: 'Data erasure completed'
    });
  } catch (error) {
    console.error('Error erasing user data:', error);
    res.status(500).json({ error: 'Failed to erase user data' });
  }
});

router.get('/data/port', gdprLimiter, authenticateToken, async (req, res) => {
  try {
    const format = req.query.format || 'JSON';
    const result = await DataSubjectRights.portUserData(req.user.id, format);
    
    let contentType;
    let fileExtension;
    
    switch (format.toLowerCase()) {
      case 'csv':
        contentType = 'text/csv';
        fileExtension = 'csv';
        break;
      case 'xml':
        contentType = 'application/xml';
        fileExtension = 'xml';
        break;
      default:
        contentType = 'application/json';
        fileExtension = 'json';
    }
    
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="portable_data_${req.user.id}.${fileExtension}"`);
    
    res.send(result.data);
  } catch (error) {
    console.error('Error porting user data:', error);
    res.status(500).json({ error: 'Failed to port user data' });
  }
});

// Data retention endpoints
router.get('/retention/status', authenticateToken, async (req, res) => {
  try {
    const status = await DataRetentionPolicy.getRetentionStatus(req.user.id);
    res.json(status);
  } catch (error) {
    console.error('Error getting retention status:', error);
    res.status(500).json({ error: 'Failed to get retention status' });
  }
});

// Privacy policy and terms endpoints
router.get('/privacy-policy', (req, res) => {
  res.json({
    version: '1.0',
    lastUpdated: '2024-01-01',
    policy: {
      dataCollection: 'We collect data necessary for providing our social media management services.',
      dataUsage: 'Your data is used to provide, maintain, and improve our services.',
      dataSharing: 'We do not sell or share your personal data with third parties without consent.',
      dataRetention: 'Data is retained according to our retention policy and legal requirements.',
      userRights: 'You have the right to access, rectify, port, and erase your personal data.',
      contact: 'privacy@socialmedia-dashboard.com'
    }
  });
});

router.get('/cookie-policy', (req, res) => {
  res.json({
    version: '1.0',
    lastUpdated: '2024-01-01',
    categories: {
      necessary: {
        description: 'Essential cookies required for basic functionality',
        required: true,
        duration: '1 year'
      },
      analytics: {
        description: 'Cookies for analyzing usage and improving our service',
        required: false,
        duration: '2 years'
      },
      marketing: {
        description: 'Cookies for personalized marketing and advertising',
        required: false,
        duration: '1 year'
      },
      functional: {
        description: 'Cookies for enhanced functionality and personalization',
        required: false,
        duration: '6 months'
      }
    }
  });
});

module.exports = router;
