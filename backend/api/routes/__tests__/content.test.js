const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const contentRoutes = require('../content');
const { testDb } = require('../../src/test/setup');

const app = express();
app.use(express.json());
app.locals.db = testDb;
app.use('/content', contentRoutes);

// Helper function to create auth token
const createAuthToken = (userId = 1) => {
  return jwt.sign(
    { userId, email: 'test@example.com' },
    process.env.JWT_SECRET || 'test-secret',
    { expiresIn: '1h' }
  );
};

describe('Content Routes', () => {
  let authToken;

  beforeEach(() => {
    authToken = createAuthToken();
  });

  describe('GET /content', () => {
    it('should return content list for authenticated user', async () => {
      const response = await request(app)
        .get('/content')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('pagination');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should return 401 for unauthenticated request', async () => {
      await request(app)
        .get('/content')
        .expect(401);
    });

    it('should filter content by platform', async () => {
      const response = await request(app)
        .get('/content?platform=linkedin')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data.every(item => item.platform === 'linkedin')).toBe(true);
    });

    it('should filter content by status', async () => {
      const response = await request(app)
        .get('/content?status=published')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data.every(item => item.status === 'published')).toBe(true);
    });
  });

  describe('POST /content', () => {
    it('should create new content successfully', async () => {
      const contentData = {
        title: 'Test Content',
        content: 'This is test content',
        platform: 'linkedin',
        content_pillars: ['thought-leadership']
      };

      const response = await request(app)
        .post('/content')
        .set('Authorization', `Bearer ${authToken}`)
        .send(contentData)
        .expect(201);

      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('data');
      expect(response.body.data.title).toBe(contentData.title);
    });

    it('should return error for missing required fields', async () => {
      const response = await request(app)
        .post('/content')
        .set('Authorization', `Bearer ${authToken}`)
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('required');
    });
  });

  describe('POST /content/generate', () => {
    it('should generate AI content successfully', async () => {
      const promptData = {
        prompt: 'Write about AI in marketing',
        platform: 'linkedin',
        tone: 'professional'
      };

      const response = await request(app)
        .post('/content/generate')
        .set('Authorization', `Bearer ${authToken}`)
        .send(promptData)
        .expect(200);

      expect(response.body).toHaveProperty('prompt');
      expect(response.body).toHaveProperty('variations');
      expect(Array.isArray(response.body.variations)).toBe(true);
    });

    it('should return error for missing prompt', async () => {
      const response = await request(app)
        .post('/content/generate')
        .set('Authorization', `Bearer ${authToken}`)
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Prompt is required');
    });
  });
});