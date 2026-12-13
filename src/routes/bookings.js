const router = require('express').Router();
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const { getUserFromToken } = require('../middleware/auth');

router.get('/me', async (req, res) => {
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

router.post('/:id/cancel', async (req, res) => {
  try {
    const user = getUserFromToken(req);
    if (!user) return res.status(401).json({ error: 'Authentication required' });

    const booking = await Booking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    
    if (String(booking.userId) !== String(user.id)) {
      return res.status(403).json({ error: 'Only owner can cancel' });
    }
    
    if (booking.status === 'cancelled') {
      return res.status(400).json({ error: 'Already cancelled' });
    }

    const event = await Event.findByPk(booking.eventId);
    if (new Date(event.date) < new Date()) {
      return res.status(400).json({ error: 'Cannot cancel past events' });
    }

    await booking.update({ status: 'cancelled' });
    await event.increment('seats', { by: booking.tickets });

    res.json({ message: 'Booking cancelled successfully', booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
