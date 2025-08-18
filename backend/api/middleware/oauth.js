
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// OAuth 2.0 Configuration
const OAUTH_PROVIDERS = {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: process.env.GOOGLE_REDIRECT_URI,
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token'
  },
  facebook: {
    clientId: process.env.FACEBOOK_CLIENT_ID,
    clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
    redirectUri: process.env.FACEBOOK_REDIRECT_URI,
    authUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v18.0/oauth/access_token'
  },
  linkedin: {
    clientId: process.env.LINKEDIN_CLIENT_ID,
    clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
    redirectUri: process.env.LINKEDIN_REDIRECT_URI,
    authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
    tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken'
  }
};

// Generate OAuth state parameter for CSRF protection
const generateOAuthState = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Verify OAuth state parameter
const verifyOAuthState = (sessionState, receivedState) => {
  return crypto.timingSafeEqual(
    Buffer.from(sessionState, 'hex'),
    Buffer.from(receivedState, 'hex')
  );
};

// Generate OAuth authorization URL
const generateAuthUrl = (provider, scopes = [], state) => {
  const config = OAUTH_PROVIDERS[provider];
  if (!config) {
    throw new Error(`Unsupported OAuth provider: ${provider}`);
  }

  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: 'code',
    scope: scopes.join(' '),
    state: state,
    access_type: 'offline' // For refresh tokens
  });

  return `${config.authUrl}?${params.toString()}`;
};

// Exchange authorization code for access token
const exchangeCodeForToken = async (provider, code, state) => {
  const config = OAUTH_PROVIDERS[provider];
  if (!config) {
    throw new Error(`Unsupported OAuth provider: ${provider}`);
  }

  const response = await fetch(config.tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Accept': 'application/json'
    },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.redirectUri,
      grant_type: 'authorization_code',
      code: code
    })
  });

  if (!response.ok) {
    throw new Error(`OAuth token exchange failed: ${response.statusText}`);
  }

  return await response.json();
};

// Refresh OAuth access token
const refreshAccessToken = async (provider, refreshToken) => {
  const config = OAUTH_PROVIDERS[provider];
  if (!config) {
    throw new Error(`Unsupported OAuth provider: ${provider}`);
  }

  const response = await fetch(config.tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Accept': 'application/json'
    },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      grant_type: 'refresh_token',
      refresh_token: refreshToken
    })
  });

  if (!response.ok) {
    throw new Error(`OAuth token refresh failed: ${response.statusText}`);
  }

  return await response.json();
};

// OAuth middleware for protecting routes
const requireOAuth = (provider) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'OAuth access token required' });
      }

      const token = authHeader.substring(7);
      
      // Verify the token with the OAuth provider
      const userInfo = await verifyOAuthToken(provider, token);
      if (!userInfo) {
        return res.status(401).json({ error: 'Invalid OAuth token' });
      }

      req.oauthUser = userInfo;
      req.oauthProvider = provider;
      next();
    } catch (error) {
      console.error('OAuth middleware error:', error);
      res.status(401).json({ error: 'OAuth authentication failed' });
    }
  };
};

// Verify OAuth token with provider
const verifyOAuthToken = async (provider, token) => {
  try {
    let userInfoUrl;
    
    switch (provider) {
      case 'google':
        userInfoUrl = `https://www.googleapis.com/oauth2/v2/userinfo?access_token=${token}`;
        break;
      case 'facebook':
        userInfoUrl = `https://graph.facebook.com/me?access_token=${token}&fields=id,name,email`;
        break;
      case 'linkedin':
        userInfoUrl = `https://api.linkedin.com/v2/people/~?oauth2_access_token=${token}`;
        break;
      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }

    const response = await fetch(userInfoUrl);
    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error('OAuth token verification error:', error);
    return null;
  }
};

module.exports = {
  generateOAuthState,
  verifyOAuthState,
  generateAuthUrl,
  exchangeCodeForToken,
  refreshAccessToken,
  requireOAuth,
  verifyOAuthToken
};
