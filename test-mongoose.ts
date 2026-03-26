import mongoose from 'mongoose';
import Blog from './src/models/Blog';
import User from './src/models/User';

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cms-dg');
  console.log('Connected');

  try {
    const user = new User({
      name: 'Test',
      email: `test${Date.now()}@test.com`,
      password: 'password',
    });
    await user.save();
    console.log('User saved successfully');

    const blog = new Blog({
      title: 'Test Blog',
      bannerImage: 'image.png',
      content: 'test content',
      author: user._id,
    });
    
    await blog.save();
    console.log('Blog saved successfully');
  } catch (e) {
    console.error('ERROR TRACE:', e);
  }

  process.exit();
}

run();
