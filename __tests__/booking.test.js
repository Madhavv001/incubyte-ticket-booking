// Purani lines ko hata de, ye paste kar de:
const app = require('../src/app');
const sequelize = require('../src/config/db');
const User = require('../src/models/User');
const Event = require('../src/models/Event');
const Event = require('../src/models/Event');
const Booking = require('../models/Booking');
const bcrypt = require('bcryptjs');

let adminToken;
let eventId;

beforeAll(async () => {
  await sequelize.sync({ force: true });
  
  // Admin user banana with hashed password
  const hashedPassword = await bcrypt.hash('Test123!', 10);
  const admin = await User.create({
    name: 'Test Admin',
    email: 'test@admin.com',
    password: hashedPassword,
    role: 'admin'
  });
  
  // Login karke token lena
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'test@admin.com', password: 'Test123!' });
    
  if (!loginRes.body.token) {
    throw new Error('Login failed in test setup: ' + JSON.stringify(loginRes.body));
  }
  adminToken = loginRes.body.token;
  
  // Test event create karna
  const eventRes = await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      name: 'Test Event',
      venue: 'Test Venue',
      category: 'conference',
      date: '2027-12-25T10:00:00Z',
      price: 100,
      seats: 10,
      eventCode: 'TEST001'
    });
    
  if (eventRes.status !== 201) {
    throw new Error('Event creation failed: ' + JSON.stringify(eventRes.body));
  }
  eventId = eventRes.body.id;
});

afterEach(async () => {
  await Booking.destroy({ where: {} });
  await Event.destroy({ where: {} });
});

afterAll(async () => {
  await sequelize.close();
});

describe('Booking Business Rules (TDD)', () => {
  test('✅ Should successfully book tickets and decrease seats', async () => {
    const res = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ tickets: 2 });
      
    expect(res.status).toBe(201);
    expect(res.body.booking.tickets).toBe(2);
    
    const event = await Event.findByPk(eventId);
    expect(event.seats).toBe(8);
  });

  test('❌ Should fail if requested tickets exceed available seats', async () => {
    const res = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ tickets: 100 });
      
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('insufficient seats');
  });

  test('❌ Should fail for past events', async () => {
    const pastEvent = await Event.create({
      name: 'Past Event',
      venue: 'Test',
      category: 'concert',
      date: '2020-01-01T10:00:00Z',
      price: 50,
      seats: 10,
      eventCode: 'PAST001'
    });
    
    const res = await request(app)
      .post(`/api/events/${pastEvent.id}/book`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ tickets: 1 });
      
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('past events');
  });
});
