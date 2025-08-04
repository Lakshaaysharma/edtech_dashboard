const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  level: {
    type: Number,
    default: 1,
    min: 1
  },
  totalPoints: {
    type: Number,
    default: 0,
    min: 0
  },
  nextLevelPoints: {
    type: Number,
    default: 100
  },
  completedAssignments: {
    type: Number,
    default: 0
  },
  totalAssignments: {
    type: Number,
    default: 0
  },
  currentStreak: {
    type: Number,
    default: 0
  },
  longestStreak: {
    type: Number,
    default: 0
  },
  lastActivityDate: {
    type: Date,
    default: Date.now
  },
  weeklyGoal: {
    type: Number,
    default: 5
  },
  completedThisWeek: {
    type: Number,
    default: 0
  },
  weekStartDate: {
    type: Date,
    default: Date.now
  },
  globalRank: {
    type: Number,
    default: 0
  },
  classRank: {
    type: Number,
    default: 0
  },
  // Add assignments field for students to access assignments
  assignments: [{
    title: String,
    description: String,
    subject: String,
    dueDate: Date,
    points: Number,
    type: String,
    status: String,
    totalStudents: Number,
    submittedCount: Number,
    averageScore: Number,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  achievements: [{
    name: String,
    description: String,
    earnedAt: {
      type: Date,
      default: Date.now
    },
    points: Number
  }],
  assignmentHistory: [{
    assignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment'
    },
    title: String,
    score: Number,
    completedAt: {
      type: Date,
      default: Date.now
    },
    pointsEarned: Number
  }],
  courseEnrollments: [{
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    },
    enrolledAt: {
      type: Date,
      default: Date.now
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    completedModules: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module'
    }]
  }]
}, {
  timestamps: true
});

// Index for better query performance
studentSchema.index({ userId: 1 });
studentSchema.index({ totalPoints: -1 }); // For ranking
studentSchema.index({ level: -1 });

// Pre-save middleware to update level based on points
studentSchema.pre('save', function(next) {
  // Calculate level based on total points
  // Level 1: 0-99 points
  // Level 2: 100-299 points
  // Level 3: 300-599 points
  // Level 4: 600-999 points
  // Level 5: 1000-1499 points
  // And so on...
  
  const newLevel = Math.floor(Math.sqrt(this.totalPoints / 100)) + 1;
  const newNextLevelPoints = Math.pow(newLevel, 2) * 100;
  
  if (newLevel !== this.level) {
    this.level = newLevel;
    this.nextLevelPoints = newNextLevelPoints;
  }
  
  next();
});

// Instance method to add points
studentSchema.methods.addPoints = async function(points, reason = 'Assignment completion') {
  this.totalPoints += points;
  
  // Update streak if activity is today
  const today = new Date().toDateString();
  const lastActivity = new Date(this.lastActivityDate).toDateString();
  
  if (today === lastActivity) {
    // Already logged activity today
  } else if (new Date(this.lastActivityDate).getTime() + 24 * 60 * 60 * 1000 >= new Date().getTime()) {
    // Activity within 24 hours, increment streak
    this.currentStreak += 1;
    if (this.currentStreak > this.longestStreak) {
      this.longestStreak = this.currentStreak;
    }
  } else {
    // Break in streak, reset to 1
    this.currentStreak = 1;
  }
  
  this.lastActivityDate = new Date();
  
  // Update weekly progress
  this.updateWeeklyProgress();
  
  await this.save();
  return this;
};

// Instance method to complete assignment
studentSchema.methods.completeAssignment = async function(assignmentId, title, score, pointsEarned) {
  this.completedAssignments += 1;
  this.totalAssignments += 1;
  this.completedThisWeek += 1;
  
  this.assignmentHistory.push({
    assignmentId,
    title,
    score,
    pointsEarned,
    completedAt: new Date()
  });
  
  await this.addPoints(pointsEarned, `Assignment: ${title}`);
  return this;
};

// Instance method to update weekly progress
studentSchema.methods.updateWeeklyProgress = function() {
  const now = new Date();
  const weekStart = new Date(this.weekStartDate);
  const daysDiff = Math.floor((now - weekStart) / (1000 * 60 * 60 * 24));
  
  if (daysDiff >= 7) {
    // New week, reset counters
    this.completedThisWeek = 0;
    this.weekStartDate = now;
  }
};

// Instance method to get progress percentage
studentSchema.methods.getProgressPercentage = function() {
  if (this.totalAssignments === 0) return 0;
  return Math.round((this.completedAssignments / this.totalAssignments) * 100);
};

// Instance method to get level progress
studentSchema.methods.getLevelProgress = function() {
  const currentLevelPoints = Math.pow(this.level - 1, 2) * 100;
  const pointsInCurrentLevel = this.totalPoints - currentLevelPoints;
  const pointsNeededForLevel = this.nextLevelPoints - currentLevelPoints;
  
  return Math.min(100, Math.round((pointsInCurrentLevel / pointsNeededForLevel) * 100));
};

// Static method to get global rankings
studentSchema.statics.getGlobalRankings = async function(limit = 10) {
  return await this.find()
    .sort({ totalPoints: -1, level: -1 })
    .limit(limit)
    .populate('userId', 'name email')
    .select('userId level totalPoints currentStreak');
};

// Static method to update global rankings
studentSchema.statics.updateGlobalRankings = async function() {
  const students = await this.find().sort({ totalPoints: -1, level: -1 });
  
  for (let i = 0; i < students.length; i++) {
    students[i].globalRank = i + 1;
    await students[i].save();
  }
};

// Static method to find or create student
studentSchema.statics.findOrCreateStudent = async function(userId) {
  // Check the user's role before creating a student
  const User = require('./User');
  const user = await User.findById(userId);
  if (!user || user.role !== 'student') {
    throw new Error('Cannot create Student: user is not a student');
  }
  let student = await this.findOne({ userId });
  if (!student) {
    student = await this.create({ userId });
  }
  return student;
};

module.exports = mongoose.model('Student', studentSchema); 