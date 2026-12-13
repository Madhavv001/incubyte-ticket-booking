// Purani lines ko hata de, ye paste kar de:
const sequelize = require('./src/config/db');
const User = require('./src/models/User');
const Event = require('./src/models/Event');
const bcrypt = require('bcryptjs');

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('? Database synced successfully.');

    // Admin user banana with hashed password
    const hashedPassword = await bcrypt.hash('Admin123!', 10);
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@test.com',
      password: hashedPassword,
      role: 'admin'
    });
    console.log('? Admin created:', admin.email);

    // Sample events add karna
    await Event.bulkCreate([
      {
        name: 'Tech Conference 2027',
        venue: 'Delhi NCR',
        category: 'conference',
        date: new Date('2027-06-15T10:00:00Z'),
        price: 500,
        seats: 100,
        eventCode: 'TC2027'
      },
      {
        name: 'Summer Music Fest',
        venue: 'Mumbai Arena',
        category: 'concert',
        date: new Date('2027-07-20T18:00:00Z'),
        price: 1500,
        seats: 500,
        eventCode: 'SMF27'
      }
    ]);
    console.log('? Sample events created successfully!');
    process.exit(0);
  } catch (err) {
    console.error('? Seeding failed:', err);
    process.exit(1);
  }
}

seed();
