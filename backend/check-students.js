const mongoose = require('mongoose');
const Student = require('./models/Student');
const User = require('./models/User');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/career-dashboard', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

async function checkStudents() {
  try {
    console.log('Checking database for students...');
    
    // Check all users
    const users = await User.find({});
    console.log('Total users:', users.length);
    users.forEach(user => {
      console.log(`- ${user.name} (${user.email}) - Role: ${user.role}`);
    });
    
    // Check all students
    const students = await Student.find({}).populate('userId', 'name email');
    console.log('Total students:', students.length);
    students.forEach(student => {
      console.log(`- Student ID: ${student._id}`);
      if (student.userId) {
        console.log(`  User: ${student.userId.name} (${student.userId.email})`);
      } else {
        console.log(`  User: null (orphaned student record)`);
      }
    });
    
  } catch (error) {
    console.error('Error checking students:', error);
  } finally {
    mongoose.connection.close();
  }
}

checkStudents(); 