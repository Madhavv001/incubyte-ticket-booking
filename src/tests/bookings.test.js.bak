const request = require('supertest');
const app = require('../app');
const sequelize = require('../config/db');
const User = require('../models/User');
const Event = require('../models/Event');
const Booking = require('../models/Booking');

let userToken;
let eventId;
let bookingId;

beforeAll(async () => {
  await sequelize.sync({ force: true });
  
  const userRes = await request(app).post('/api/auth/register').send({
    email: 'booker@test.com', password: 'Book123!', name: 'Booker'
  });
  userToken = userRes.body.token;
  
  const eventRes = await request(app).post('/api/events').set('Authorization', `Bearer ${userToken}`).send({
    name: 'Concert', venue: 'Delhi', category: 'concert',
    date: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    price: 1000, seats: 50, eventCode: 'CNC27'
  });
  eventId = eventRes.body.id;
});

afterEach(async () => {
  await Booking.destroy({ where: {} });
  await Event.update({ seats: 50 }, { where: { id: eventId } });
});

describe('Booking API', () => {
  it('should book tickets successfully', async () => {
    const res = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body.booking.tickets).toBe(2);
    expect(res.body.booking.totalPrice).toBe(2000);
    
    const eventCheck = await Event.findByPk(eventId);
    expect(eventCheck.seats).toBe(48);
  });

  it('should reject booking if insufficient seats', async () => {
    const res = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 999 });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('insufficient');
  });

  it('should cancel booking and restore seats', async () => {
    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 5 });
    
    bookingId = bookRes.body.booking.id;

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.booking.status).toBe('cancelled');
    
    const eventCheck = await Event.findByPk(eventId);
    expect(eventCheck.seats).toBe(50); // Seats restored
  });

  it('should reject double cancellation', async () => {
    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });
    
    const bid = bookRes.body.booking.id;

    await request(app).post(`/api/bookings/${bid}/cancel`).set('Authorization', `Bearer ${userToken}`);
    
    const res = await request(app)
      .post(`/api/bookings/${bid}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('already cancelled');
  });
});