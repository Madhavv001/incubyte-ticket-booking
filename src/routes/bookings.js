const router = require('express').Router();
const jwt = require('jsonwebtoken');
const Event = require('../models/Event');
const Booking = require('../models/Booking');

// Middleware to extract user from token
const getUserFromToken = (req) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET || 'secret');
  } catch {
    return null;
  }
};

// POST /api/events/:id/book - Book Tickets
router.post('/events/:id/book', async (req, res) => {
  try {
    const user = getUserFromToken(req);
    if (!user) return res.status(401).json({ error: 'Authentication required' });

    const event = await Event.findByPk(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    // Business Rule: No past events
    if (new Date(event.date) < new Date()) {
      return res.status(400).json({ error: 'Cannot book past events' });
    }

    const { tickets } = req.body;
    if (!tickets || tickets < 1 || tickets > event.seats) {
      return res.status(400).json({ error: 'Invalid ticket count or insufficient seats' });
    }

    // Create booking and decrement seats atomically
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

// POST /api/bookings/:id/cancel - Cancel Booking
router.post('/bookings/:id/cancel', async (req, res) => {
  try {
    const user = getUserFromToken(req);
    if (!user) return res.status(401).json({ error: 'Authentication required' });

    const booking = await Booking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    // Business Rule: Only owner can cancel
    if (booking.userId !== user.id) {
      return res.status(403).json({ error: 'Only the booking owner can cancel' });
    }

    // Business Rule: Cannot cancel twice
    if (booking.status === 'cancelled') {
      return res.status(400).json({ error: 'Booking already cancelled' });
    }

    // Business Rule: Cannot cancel past events
    const event = await Event.findByPk(booking.eventId);
    if (new Date(event.date) < new Date()) {
      return res.status(400).json({ error: 'Cannot cancel past events' });
    }

    // Update booking and restore seats
    await booking.update({ status: 'cancelled' });
    await event.increment('seats', { by: booking.tickets });

    res.json({ 
      message: 'Booking cancelled successfully', 
      booking: { ...booking.toJSON(), eventName: event.name } 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/bookings/me - Get User's Bookings
router.get('/bookings/me', async (req, res) => {
  try {
    const user = getUserFromToken(req);
    if (!user) return res.status(401).json({ error: 'Authentication required' });

    const bookings = await Booking.findAll({ 
      where: { userId: user.id },
      include: [{ model: Event, attributes: ['name', 'date', 'venue'] }]
    });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;