const router = require('express').Router();
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const Event = require('../models/Event');
const Booking = require('../models/Booking');

// Simplified Auth Middleware
const isAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded; 
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// POST /api/events - Create Event
router.post('/', isAdmin, async (req, res) => {
  try {
    const { name, venue, category, date, price, seats, eventCode } = req.body;
    if (!name || !venue || !category || !date || !price || !seats || !eventCode) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    const existingEvent = await Event.findOne({ where: { eventCode } });
    if (existingEvent) return res.status(409).json({ error: 'Event code already exists' });
    const event = await Event.create({ name, venue, category, date, price, seats, eventCode });
    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/events - List All Upcoming Events
router.get('/', async (req, res) => {
  try {
    const events = await Event.findAll({
      where: { date: { [Op.gte]: new Date() } },
      order: [['date', 'ASC']]
    });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/events/search - Search Events
router.get('/search', async (req, res) => {
  try {
    const { category, name, minPrice, maxPrice } = req.query;
    const whereClause = {};
    if (category) whereClause.category = category;
    if (name) whereClause.name = { [Op.iLike]: `%${name}%` };
    if (minPrice || maxPrice) {
      whereClause.price = {};
      if (minPrice) whereClause.price[Op.gte] = minPrice;
      if (maxPrice) whereClause.price[Op.lte] = maxPrice;
    }
    const events = await Event.findAll({ where: whereClause });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/events/:id - Update Event
router.put('/:id', isAdmin, async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    await event.update(req.body);
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/events/:id - Delete Event
router.delete('/:id', isAdmin, async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    await event.destroy();
    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ NEW: POST /api/events/:id/add-seats - Add Seats (Admin Only)
router.post('/:id/add-seats', isAdmin, async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    
    const { seats } = req.body;
    if (!seats || typeof seats !== 'number' || seats < 1) {
      return res.status(400).json({ error: 'Invalid seat count. Must be a positive integer.' });
    }
    
    await event.increment('seats', { by: seats });
    res.json({ message: `${seats} seats added successfully`, event });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/events/:id/book - Book Tickets
router.post('/:id/book', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Authentication required' });
    
    const user = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const event = await Event.findByPk(req.params.id);
    
    if (!event) return res.status(404).json({ error: 'Event not found' });
    if (new Date(event.date) < new Date()) return res.status(400).json({ error: 'Cannot book past events' });

    const { tickets } = req.body;
    if (!tickets || tickets < 1 || tickets > event.seats) {
      return res.status(400).json({ error: 'Invalid ticket count or insufficient seats' });
    }

    const booking = await Booking.create({
      userId: user.id,
      eventId: event.id,
      tickets,
      totalPrice: parseFloat(event.price) * tickets,
      status: 'confirmed'
    });

    await event.decrement('seats', { by: tickets });

    res.status(201).json({ 
      message: 'Booking confirmed', 
      booking: { ...booking.toJSON(), eventName: event.name } 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;