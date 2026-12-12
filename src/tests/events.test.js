const request = require('supertest');
const app = require('../app');
const sequelize = require('../config/db');
const User = require('../models/User');
const Event = require('../models/Event');

let adminToken;
let userToken;

beforeAll(async () => {
  await sequelize.sync({ force: true });
  
  // Create Admin User
  const adminRes = await request(app).post('/api/auth/register').send({
    email: 'admin@test.com', password: 'Admin123!', name: 'Admin'
  });
  adminToken = adminRes.body.token;
  
  // Create Regular User
  const userRes = await request(app).post('/api/auth/register').send({
    email: 'user@test.com', password: 'User123!', name: 'User'
  });
  userToken = userRes.body.token;
});

afterEach(async () => {
  await Event.destroy({ where: {} });
});

describe('Events API', () => {
  it('should create an event as admin', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Tech Conference',
        venue: 'Delhi NCR',
        category: 'conference',
        date: '2027-06-15T10:00:00Z',
        price: 500,
        seats: 100,
        eventCode: 'TC2027'
      });

    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Tech Conference');
  });

  it('should reject non-admin creating event', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Fake Event', venue: 'Mumbai', category: 'concert',
        date: '2027-07-01T18:00:00Z', price: 1000, seats: 50, eventCode: 'FE01'
      });

    expect(res.status).toBe(403);
  });

  it('should reject duplicate event code', async () => {
    await request(app).post('/api/events').set('Authorization', `Bearer ${adminToken}`).send({
      name: 'First Event', venue: 'Bangalore', category: 'sports',
      date: '2027-08-10T14:00:00Z', price: 300, seats: 200, eventCode: 'DUP01'
    });

    const res = await request(app).post('/api/events').set('Authorization', `Bearer ${adminToken}`).send({
      name: 'Second Event', venue: 'Chennai', category: 'theatre',
      date: '2027-09-05T19:00:00Z', price: 800, seats: 150, eventCode: 'DUP01'
    });

    expect(res.status).toBe(409);
  });
});