const router = require('express').Router();
const jwt = require('jsonwebtoken');
const Event = require('../models/Event');

// Middleware to check Admin role
const isAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    // For now, we assume admin@test.com is admin. In production, use roles table.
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

module.exports = router;