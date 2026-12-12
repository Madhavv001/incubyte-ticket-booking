const sequelize = require('./config/db');
const User = require('./models/User');
const Event = require('./models/Event');

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('✅ Database synced successfully.');

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@test.com',
      password: 'Admin123!',
      role: 'admin'
    });
    console.log(\✅ Admin created: \\);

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
    console.log('✅ Sample events created successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
}

seed();
