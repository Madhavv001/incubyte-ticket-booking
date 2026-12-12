const request = require('supertest');
const app = require('../app');

describe('User Registration', () => {
  it('should register a new user with valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'SecurePass123!',
        name: 'Test User'
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('test@example.com');
  });

  it('should reject registration with missing email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        password: 'SecurePass123!'
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Email is required');
  });
});