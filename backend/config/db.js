const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/storyhug');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Seed initial admin user if not present
    await seedAdmin();
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

const seedAdmin = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@storyhug.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    let admin = await User.findOne({ role: 'admin' });
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    if (!admin) {
      console.log('No admin user found. Creating a default admin...');
      admin = new User({
        name: 'StoryHug Admin',
        email: adminEmail,
        password: hashedPassword,
        phone: '1234567890',
        age: 30,
        address: 'StoryHug Office, Bangalore',
        school: 'N/A',
        standard: 'N/A',
        role: 'admin'
      });
      
      await admin.save();
      console.log('Default admin created successfully:');
      console.log(`Email: ${adminEmail}`);
      console.log(`Password: ${adminPassword}`);
    } else {
      let needsUpdate = false;
      if (admin.email !== adminEmail) {
        admin.email = adminEmail;
        needsUpdate = true;
      }
      
      const isPasswordMatch = await bcrypt.compare(adminPassword, admin.password);
      if (!isPasswordMatch) {
        admin.password = hashedPassword;
        needsUpdate = true;
      }

      if (needsUpdate) {
        await admin.save();
        console.log('Admin credentials updated successfully:');
        console.log(`Email: ${adminEmail}`);
        console.log(`Password: ${adminPassword}`);
      } else {
        console.log('Admin user exists with current credentials. Seeding skipped.');
      }
    }
  } catch (error) {
    console.error(`Error seeding admin: ${error.message}`);
  }
};

module.exports = connectDB;
