const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Token se user nikalne ka helper function
const getUserFromToken = (req) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET || 'secret');
  } catch {
    return null;
  }
};

// Admin check middleware - sirf admin hi events manage kar sakta hai
const isAdmin = async (req, res, next) => {
  const user = getUserFromToken(req);
  if (!user) return res.status(401).json({ error: 'No token provided' });
  
  const dbUser = await User.findByPk(user.id);
  if (!dbUser || dbUser.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  req.user = user;
  next();
};

module.exports = { getUserFromToken, isAdmin };