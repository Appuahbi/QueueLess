require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/queueless');
  console.log('✅ Connected to MongoDB');
};

const seed = async () => {
  await connectDB();

  const User   = require('./models/User');
  const Place  = require('./models/Place');
  const Queue  = require('./models/Queue');

  // Clear existing data
  await User.deleteMany({});
  await Place.deleteMany({});
  await Queue.deleteMany({});

  // Create demo users
  const adminUser = await User.create({
    name: 'Admin User',
    email: 'admin@demo.com',
    password: 'password123',
    role: 'admin',
    phone: '+91 98765 00001',
  });

  await User.create({
    name: 'Demo User',
    email: 'user@demo.com',
    password: 'password123',
    role: 'user',
    phone: '+91 98765 00002',
  });

  console.log('✅ Users created');

  // Create demo places (Ludhiana, Punjab)
  const places = await Place.insertMany([
    {
      name: 'Civil Hospital Ludhiana',
      type: 'hospital',
      address: 'BRS Nagar, Ludhiana, Punjab 141012',
      location: { type: 'Point', coordinates: [75.8573, 30.9010] },
      phone: '0161-2401234',
      avgServiceTime: 8,
      openHours: { open: '08:00', close: '18:00' },
      adminId: adminUser._id,
    },
    {
      name: 'Punjab National Bank – Main Branch',
      type: 'bank',
      address: 'Feroze Gandhi Market, Ludhiana, Punjab 141001',
      location: { type: 'Point', coordinates: [75.8742, 30.9003] },
      phone: '0161-2441234',
      avgServiceTime: 5,
      openHours: { open: '10:00', close: '16:00' },
      adminId: adminUser._id,
    },
    {
      name: 'DC Office Ludhiana',
      type: 'government',
      address: 'Ferozepur Road, Ludhiana, Punjab 141001',
      location: { type: 'Point', coordinates: [75.8605, 30.9120] },
      phone: '0161-2440001',
      avgServiceTime: 10,
      openHours: { open: '09:00', close: '17:00' },
      adminId: adminUser._id,
    },
    {
      name: 'SBI – Sarabha Nagar',
      type: 'bank',
      address: 'Sarabha Nagar, Ludhiana, Punjab 141001',
      location: { type: 'Point', coordinates: [75.8450, 30.8950] },
      phone: '0161-2551234',
      avgServiceTime: 6,
      openHours: { open: '10:00', close: '16:00' },
      adminId: adminUser._id,
    },
  ]);

  // Create today's queues with some activity
  const today = new Date().toISOString().split('T')[0];
  await Queue.insertMany(
    places.map((p, i) => ({
      placeId: p._id,
      date: today,
      currentToken: [12, 5, 3, 8][i],
      totalTokens: [28, 17, 9, 20][i],
      status: 'open',
      counterLabel: 'Counter 1',
    }))
  );

  console.log('✅ Places & queues seeded');
  console.log('\n🎉 Seed complete! Demo accounts:');
  console.log('   Admin: admin@demo.com / password123');
  console.log('   User:  user@demo.com  / password123');

  process.exit(0);
};

seed().catch((err) => { console.error(err); process.exit(1); });
