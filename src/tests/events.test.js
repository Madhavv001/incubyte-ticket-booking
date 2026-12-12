const request = require('supertest');
const app = require('../app');
const sequelize = require('../config/db');
const User = require('../models/User');
const Event = require('../models/Event');

let adminToken;
let userToken;
let eventId;

beforeAll(async () => {
  await sequelize.sync({ force: true });
  
  const adminRes = await request(app).post('/api/auth/register').send({
    email: 'admin@test.com', password: 'Admin123!', name: 'Admin'
  });
  adminToken = adminRes.body.token;
  
  const userRes = await request(app).post('/api/auth/register').send({
    email: 'user@test.com', password: 'User123!', name: 'User'
  });
  userToken = userRes.body.token;
});

afterEach(async () => {
  await Event.destroy({ where: {} });
});

describe('Events API - Create', () => {
  it('should create an event as admin', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Tech Conference', venue: 'Delhi NCR', category: 'conference',
        date: '2027-06-15T10:00:00Z', price: 500, seats: 100, eventCode: 'TC2027'
      });

    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Tech Conference');
    eventId = res.body.id;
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
});

describe('Events API - Read & Search', () => {
  beforeEach(async () => {
    await Event.create({
      name: 'Summer Fest', venue: 'Goa', category: 'concert',
      date: '2027-08-10T19:00:00Z', price: 1500, seats: 500, eventCode: 'SF27'
    });
    await Event.create({
      name: 'Cricket Match', venue: 'Stadium', category: 'sports',
      date: '2027-09-05T14:00:00Z', price: 800, seats: 200, eventCode: 'CM27'
    });
  });

  it('should get all upcoming events', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThanOrEqual(2);
  });

  it('should search events by category', async () => {
    const res = await request(app).get('/api/events/search?category=sports');
    expect(res.status).toBe(200);
    expect(res.body[0].name).toBe('Cricket Match');
  });
});

describe('Events API - Update & Delete', () => {
  beforeEach(async () => {
    const res = await request(app).post('/api/events').set('Authorization', `Bearer ${adminToken}`).send({
      name: 'Old Event', venue: 'Pune', category: 'theatre',
      date: '2027-10-01T18:00:00Z', price: 400, seats: 100, eventCode: 'OE27'
    });
    eventId = res.body.id;
  });

  it('should update event details as admin', async () => {
    const res = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Updated Event Name' });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Updated Event Name');
  });

  it('should delete event as admin', async () => {
    const res = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    
    const checkRes = await request(app).get('/api/events');
    expect(checkRes.body.find(e => e.id === eventId)).toBeUndefined();
  });
});