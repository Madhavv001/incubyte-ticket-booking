const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Event = sequelize.define('Event', {
  name: { type: DataTypes.STRING, allowNull: false },
  venue: { type: DataTypes.STRING, allowNull: false },
  category: { 
    type: DataTypes.ENUM('concert', 'conference', 'sports', 'theatre'), 
    allowNull: false 
  },
  date: { type: DataTypes.DATE, allowNull: false },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  seats: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  eventCode: { type: DataTypes.STRING, unique: true, allowNull: false }
});

module.exports = Event;