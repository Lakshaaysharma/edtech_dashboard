const mongoose = require('mongoose');
const Student = require('./models/Student');
const User = require('./models/User');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/career-dashboard', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

async function createTestStudent() {
  try {
    console.log('Creating test student...');
    
    // Create a test user with student role
    const testUser = new User({
      name: 'Test Student',
      email: 'teststudent@example.com',
      password: 'password123',
      role: 'student'
    });

    await testUser.save();
    console.log('Created test user:', testUser.name);

    // Create a student profile
    const testStudent = new Student({
      userId: testUser._id,
      level: 1,
      totalPoints: 50
    });

    await testStudent.save();
    console.log('Created test student profile');

    console.log('Test student created successfully!');
    console.log('User ID:', testUser._id);
    console.log('Student ID:', testStudent._id);
    
  } catch (error) {
    console.error('Error creating test student:', error);
  } finally {
    mongoose.connection.close();
  }
}

createTestStudent(); 