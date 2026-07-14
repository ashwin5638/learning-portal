import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import app from './app.js';
import User from './models/User.js';
import Video from './models/Video.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

// Seed default users and videos if database is empty
const seedData = async () => {
  try {
    // Seed Users
    const userCount = await User.countDocuments();
    let adminId;

    if (userCount === 0) {
      console.log('Seeding default users...');
      
      const admin = await User.create({
        name: 'System Admin',
        email: 'admin@example.com',
        password: 'password123', // Will be hashed automatically via pre-save hook
        role: 'admin',
      });
      adminId = admin._id;

      await User.create({
        name: 'Jane Doe',
        email: 'student@example.com',
        password: 'password123',
        role: 'student',
      });

      console.log('Default users seeded: admin@example.com / student@example.com (password123)');
    } else {
      const admin = await User.findOne({ role: 'admin' });
      adminId = admin ? admin._id : null;
    }

    // Seed Videos
    const videoCount = await Video.countDocuments();
    if (videoCount === 0 && adminId) {
      console.log('Seeding sample videos...');

      await Video.create([
        {
          title: 'Introduction to React & Vite',
          description: 'A beginner-friendly overview of Vite and how it structures React applications for fast development.',
          url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
          duration: 15,
          thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=400&q=80',
          uploadedBy: adminId,
        },
        {
          title: 'Mastering React Context & State',
          description: 'Deep dive into React Context API for clean global state management without Redux boilerplate.',
          url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
          duration: 15,
          thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=400&q=80',
          uploadedBy: adminId,
        },
        {
          title: 'Express REST APIs & Security',
          description: 'Learn to design bulletproof Express APIs with JSON Web Tokens and authentication guards.',
          url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
          duration: 15,
          thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=400&q=80',
          uploadedBy: adminId,
        }
      ]);

      console.log('Sample videos seeded successfully.');
    }
  } catch (error) {
    console.error('Error seeding database:', error.message);
  }
};

// Connect to Database & Start Server
const startServer = async () => {
  await connectDB();
  await seedData();
  
  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
};

startServer();
