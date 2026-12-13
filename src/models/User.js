const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const User = sequelize.define('User', {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
  // Admin check ke liye role field add kiya
  role: { 
    type: DataTypes.ENUM('user', 'admin'), 
    defaultValue: 'user',
    allowNull: false 
  }
});

module.exports = User;