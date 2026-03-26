const mongoose = require('mongoose');

// Mock a test to see what throws the error
async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/test-cms');
  console.log('Connected');

  const Blog = require('./src/models/Blog').default;

  try {
    const blog = new Blog({
      title: 'Test Blog',
      bannerImage: 'image.png',
      content: 'test content',
      author: new mongoose.Types.ObjectId(),
    });
    
    await blog.save();
    console.log('Saved successfully');
  } catch (e) {
    console.error('ERROR TRACE:', e);
  }

  process.exit();
}

run();
