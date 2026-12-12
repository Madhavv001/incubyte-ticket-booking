const request = require('supertest');
const app = require('../app');
const sequelize = require('../config/db');
const User = require('../models/User');

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterEach(async () => {
  await User.destroy({ where: {} });
});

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

  it('should reject duplicate email registration', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'dup@example.com',
        password: 'Pass123!',
        name: 'First User'
      });

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'dup@example.com',
        password: 'Pass456!',
        name: 'Second User'
      });

    expect(res.status).toBe(409);
    expect(res.body.error).toContain('already registered');
  });
});

describe('User Login', () => {
  beforeEach(async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'login@example.com',
        password: 'MyPass123!',
        name: 'Login User'
      });
  });

  it('should login with valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login@example.com',
        password: 'MyPass123!'
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
  });

  it('should reject invalid password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login@example.com',
        password: 'WrongPass!'
      });

    expect(res.status).toBe(401);
  });
});