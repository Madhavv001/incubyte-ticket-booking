const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Booking = sequelize.define('Booking', {
  userId: { type: DataTypes.INTEGER, allowNull: false },
  eventId: { type: DataTypes.INTEGER, allowNull: false },
  tickets: { type: DataTypes.INTEGER, allowNull: false },
  totalPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  status: { 
    type: DataTypes.ENUM('confirmed', 'cancelled'), 
    defaultValue: 'confirmed',
    allowNull: false 
  },
  bookedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
});

module.exports = Booking;