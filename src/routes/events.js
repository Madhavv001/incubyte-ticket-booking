const router = require('express').Router();
const jwt = require('jsonwebtoken');
const Event = require('../models/Event');

// Middleware to check Admin role
const isAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    if (decoded.email !== 'admin@test.com') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// POST /api/events - Create Event (Admin Only)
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
      where: { date: { [require('sequelize').Op.gte]: new Date() } },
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
    if (name) whereClause.name = { [require('sequelize').Op.iLike]: `%${name}%` };
    if (minPrice || maxPrice) {
      whereClause.price = {};
      if (minPrice) whereClause.price[require('sequelize').Op.gte] = minPrice;
      if (maxPrice) whereClause.price[require('sequelize').Op.lte] = maxPrice;
    }

    const events = await Event.findAll({ where: whereClause });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/events/:id - Update Event (Admin Only)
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

// DELETE /api/events/:id - Delete Event (Admin Only)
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

module.exports = router;