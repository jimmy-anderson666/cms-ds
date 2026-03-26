import mongoose from 'mongoose';
import dbConnect from '../lib/mongoose';
import User from '../models/User';

const seed = async () => {
  try {
    await dbConnect();
    
    const adminEmail = 'admin@dashboard.com';
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (!existingAdmin) {
      console.log('Creating admin user...');
      await User.create({
        name: 'Admin',
        email: adminEmail,
        password: 'Admin@1234',
        role: 'admin',
      });
      console.log('Seeded successfully: Admin user created');
    } else {
      console.log('Admin user already exists');
    }
  } catch (error) {
    console.error('Seed error:', error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

seed();
