const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Social Media Management Dashboard API',
    version: '1.0.0',
    description: 'Comprehensive API for social media content management, analytics, and collaboration',
    contact: {
      name: 'API Support',
      email: 'support@socialmedia-dashboard.com'
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT'
    }
  },
  servers: [
    {
      url: 'http://localhost:5000/api',
      description: 'Development server'
    },
    {
      url: 'https://api.socialmedia-dashboard.com',
      description: 'Production server'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer', description: 'User ID' },
          email: { type: 'string', format: 'email', description: 'User email address' },
          firstName: { type: 'string', description: 'User first name' },
          lastName: { type: 'string', description: 'User last name' },
          role: { type: 'string', enum: ['admin', 'editor', 'contributor'], description: 'User role' },
          teamId: { type: 'integer', description: 'Team ID' }
        }
      },
      Content: {
        type: 'object',
        properties: {
          id: { type: 'integer', description: 'Content ID' },
          title: { type: 'string', description: 'Content title' },
          content: { type: 'string', description: 'Content body' },
          platform: { type: 'string', enum: ['linkedin', 'twitter', 'facebook', 'instagram'], description: 'Target platform' },
          status: { type: 'string', enum: ['draft', 'scheduled', 'published', 'archived'], description: 'Content status' },
          scheduledFor: { type: 'string', format: 'date-time', description: 'Scheduled publication date' },
          contentPillars: { type: 'array', items: { type: 'string' }, description: 'Associated content pillars' },
          createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
          updatedAt: { type: 'string', format: 'date-time', description: 'Last update timestamp' }
        }
      },
      Analytics: {
        type: 'object',
        properties: {
          contentId: { type: 'integer', description: 'Content ID' },
          platform: { type: 'string', description: 'Platform name' },
          engagement: {
            type: 'object',
            properties: {
              totalImpressions: { type: 'integer', description: 'Total impressions' },
              totalClicks: { type: 'integer', description: 'Total clicks' },
              totalLikes: { type: 'integer', description: 'Total likes' },
              totalShares: { type: 'integer', description: 'Total shares' },
              totalComments: { type: 'integer', description: 'Total comments' },
              engagementRate: { type: 'number', format: 'float', description: 'Engagement rate' }
            }
          }
        }
      },
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string', description: 'Error message' },
          code: { type: 'string', description: 'Error code' },
          details: { type: 'object', description: 'Additional error details' }
        }
      }
    }
  },
  security: [
    {
      bearerAuth: []
    }
  ]
};

module.exports = {
  definition: swaggerDefinition,
  apis: ['./routes/*.js']
};