const app = require('./app');
const sequelize = require('./config/db');
const User = require('./models/User');
const Event = require('./models/Event');
const Booking = require('./models/Booking');

// Define Associations with explicit foreign keys to avoid duplicates
Booking.belongsTo(Event, { foreignKey: 'eventId' });
Booking.belongsTo(User, { foreignKey: 'userId' });

const PORT = process.env.PORT || 3000;

// ✅ Force: false kiya taaki data persist rahe
sequelize.sync({ force: false }).then(() => {
  console.log('Database synced successfully (Data Preserved)');
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to sync database:', err);
});