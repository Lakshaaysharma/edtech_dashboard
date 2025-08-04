const express = require('express');
const asyncHandler = require('express-async-handler');
const { protect } = require('../middleware/auth');
const Student = require('../models/Student');
const User = require('../models/User');

const router = express.Router();

// @desc    Get student dashboard data
// @route   GET /api/students/dashboard
// @access  Private
router.get('/dashboard', protect, asyncHandler(async (req, res) => {
  // Ensure user is a student
  if (req.user.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only students can access this endpoint.'
    });
  }

  // Find or create student record
  let student = await Student.findOrCreateStudent(req.user._id);
  
  // Update global rankings
  await Student.updateGlobalRankings();
  
  // Get updated student data with rankings
  student = await Student.findOne({ userId: req.user._id });
  
  // Get global leaderboard
  const leaderboard = await Student.getGlobalRankings(5);
  
  // Calculate weekly progress
  student.updateWeeklyProgress();
  
  res.json({
    success: true,
    data: {
      student: {
        level: student.level,
        totalPoints: student.totalPoints,
        nextLevelPoints: student.nextLevelPoints,
        completedAssignments: student.completedAssignments,
        totalAssignments: student.totalAssignments,
        currentStreak: student.currentStreak,
        longestStreak: student.longestStreak,
        weeklyGoal: student.weeklyGoal,
        completedThisWeek: student.completedThisWeek,
        globalRank: student.globalRank,
        classRank: student.classRank,
        progressPercentage: student.getProgressPercentage(),
        levelProgress: student.getLevelProgress(),
        lastActivityDate: student.lastActivityDate
      },
      leaderboard: leaderboard.map((item, index) => ({
        rank: index + 1,
        name: item.userId.name,
        points: item.totalPoints,
        level: item.level,
        avatar: item.userId.name.split(' ').map(n => n[0]).join('').toUpperCase(),
        isCurrentUser: item.userId._id.toString() === req.user._id.toString()
      })),
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role
      }
    }
  });
}));

// @desc    Get student profile with detailed stats
// @route   GET /api/students/profile
// @access  Private
router.get('/profile', protect, asyncHandler(async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only students can access this endpoint.'
    });
  }

  const student = await Student.findOne({ userId: req.user._id })
    .populate('assignmentHistory.assignmentId')
    .populate('courseEnrollments.courseId');

  if (!student) {
    return res.status(404).json({
      success: false,
      message: 'Student profile not found'
    });
  }

  res.json({
    success: true,
    data: {
      student: {
        level: student.level,
        totalPoints: student.totalPoints,
        nextLevelPoints: student.nextLevelPoints,
        completedAssignments: student.completedAssignments,
        totalAssignments: student.totalAssignments,
        currentStreak: student.currentStreak,
        longestStreak: student.longestStreak,
        weeklyGoal: student.weeklyGoal,
        completedThisWeek: student.completedThisWeek,
        globalRank: student.globalRank,
        classRank: student.classRank,
        progressPercentage: student.getProgressPercentage(),
        levelProgress: student.getLevelProgress(),
        achievements: student.achievements,
        assignmentHistory: student.assignmentHistory,
        courseEnrollments: student.courseEnrollments,
        lastActivityDate: student.lastActivityDate
      }
    }
  });
}));

// @desc    Complete an assignment and earn points
// @route   POST /api/students/complete-assignment
// @access  Private
router.post('/complete-assignment', protect, asyncHandler(async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only students can access this endpoint.'
    });
  }

  const { assignmentId, title, score, pointsEarned } = req.body;

  if (!title || score === undefined || !pointsEarned) {
    return res.status(400).json({
      success: false,
      message: 'Please provide assignment title, score, and points earned'
    });
  }

  let student = await Student.findOrCreateStudent(req.user._id);
  
  // Complete the assignment
  await student.completeAssignment(assignmentId, title, score, pointsEarned);
  
  // Update global rankings
  await Student.updateGlobalRankings();
  
  // Get updated student data
  student = await Student.findOne({ userId: req.user._id });

  res.json({
    success: true,
    message: 'Assignment completed successfully!',
    data: {
      level: student.level,
      totalPoints: student.totalPoints,
      nextLevelPoints: student.nextLevelPoints,
      pointsEarned,
      newStreak: student.currentStreak,
      globalRank: student.globalRank,
      levelProgress: student.getLevelProgress()
    }
  });
}));

// @desc    Add points to student (for various activities)
// @route   POST /api/students/add-points
// @access  Private
router.post('/add-points', protect, asyncHandler(async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only students can access this endpoint.'
    });
  }

  const { points, reason } = req.body;

  if (!points || points <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Please provide valid points to add'
    });
  }

  let student = await Student.findOrCreateStudent(req.user._id);
  
  // Add points
  await student.addPoints(points, reason || 'Activity completion');
  
  // Update global rankings
  await Student.updateGlobalRankings();
  
  // Get updated student data
  student = await Student.findOne({ userId: req.user._id });

  res.json({
    success: true,
    message: `Earned ${points} points!`,
    data: {
      level: student.level,
      totalPoints: student.totalPoints,
      nextLevelPoints: student.nextLevelPoints,
      pointsEarned: points,
      newStreak: student.currentStreak,
      globalRank: student.globalRank,
      levelProgress: student.getLevelProgress()
    }
  });
}));

// @desc    Get global leaderboard
// @route   GET /api/students/leaderboard
// @access  Public
router.get('/leaderboard', asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;
  
  const leaderboard = await Student.getGlobalRankings(parseInt(limit));
  
  res.json({
    success: true,
    data: leaderboard.map((item, index) => ({
      rank: index + 1,
      name: item.userId.name,
      points: item.totalPoints,
      level: item.level,
      avatar: item.userId.name.split(' ').map(n => n[0]).join('').toUpperCase(),
      streak: item.currentStreak
    }))
  });
}));

// @desc    Update weekly goal
// @route   PUT /api/students/weekly-goal
// @access  Private
router.put('/weekly-goal', protect, asyncHandler(async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only students can access this endpoint.'
    });
  }

  const { weeklyGoal } = req.body;

  if (!weeklyGoal || weeklyGoal < 1) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid weekly goal (minimum 1)'
    });
  }

  let student = await Student.findOrCreateStudent(req.user._id);
  student.weeklyGoal = weeklyGoal;
  await student.save();

  res.json({
    success: true,
    message: 'Weekly goal updated successfully',
    data: {
      weeklyGoal: student.weeklyGoal
    }
  });
}));

// @desc    Get student achievements
// @route   GET /api/students/achievements
// @access  Private
router.get('/achievements', protect, asyncHandler(async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only students can access this endpoint.'
    });
  }

  const student = await Student.findOne({ userId: req.user._id });

  if (!student) {
    return res.status(404).json({
      success: false,
      message: 'Student profile not found'
    });
  }

  res.json({
    success: true,
    data: {
      achievements: student.achievements,
      totalAchievements: student.achievements.length,
      totalAchievementPoints: student.achievements.reduce((sum, achievement) => sum + achievement.points, 0)
    }
  });
}));

// @desc    Add achievement to student
// @route   POST /api/students/achievements
// @access  Private
router.post('/achievements', protect, asyncHandler(async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only students can access this endpoint.'
    });
  }

  const { name, description, points } = req.body;

  if (!name || !description || !points) {
    return res.status(400).json({
      success: false,
      message: 'Please provide achievement name, description, and points'
    });
  }

  let student = await Student.findOrCreateStudent(req.user._id);
  
  // Check if achievement already exists
  const existingAchievement = student.achievements.find(a => a.name === name);
  if (existingAchievement) {
    return res.status(400).json({
      success: false,
      message: 'Achievement already earned'
    });
  }

  // Add achievement
  student.achievements.push({
    name,
    description,
    points,
    earnedAt: new Date()
  });

  // Add points for achievement
  await student.addPoints(points, `Achievement: ${name}`);
  
  await student.save();

  res.json({
    success: true,
    message: `Achievement unlocked: ${name}!`,
    data: {
      achievement: {
        name,
        description,
        points,
        earnedAt: new Date()
      },
      totalPoints: student.totalPoints,
      level: student.level
    }
  });
}));

// @desc    Get available assignments for student
// @route   GET /api/students/assignments/available
// @access  Private
router.get('/assignments/available', protect, asyncHandler(async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only students can access this endpoint.'
    });
  }

  try {
    // Get all active assignments from teachers
    const Teacher = require('../models/Teacher');
    const teachers = await Teacher.find({ 'assignments.status': 'active' })
      .populate('userId', 'name')
      .select('assignments userId');

    const availableAssignments = [];
    
    teachers.forEach(teacher => {
      teacher.assignments
        .filter(assignment => assignment.status === 'active')
        .forEach(assignment => {
          availableAssignments.push({
            id: assignment._id,
            title: assignment.title,
            description: assignment.description,
            subject: assignment.subject,
            dueDate: assignment.dueDate,
            points: assignment.points,
            type: assignment.type,
            teacherName: teacher.userId.name,
            createdAt: assignment.createdAt
          });
        });
    });

    res.json({
      success: true,
      data: {
        assignments: availableAssignments
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch available assignments'
    });
  }
}));

// @desc    Submit assignment
// @route   POST /api/students/assignments/submit
// @access  Private
router.post('/assignments/submit', protect, asyncHandler(async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only students can access this endpoint.'
    });
  }

  const { assignmentId, title, score, pointsEarned, submission } = req.body;

  if (!assignmentId || !title || score === undefined || !pointsEarned) {
    return res.status(400).json({
      success: false,
      message: 'Please provide assignment ID, title, score, and points earned'
    });
  }

  let student = await Student.findOrCreateStudent(req.user._id);
  
  // Complete the assignment
  await student.completeAssignment(assignmentId, title, score, pointsEarned);
  
  // Update global rankings
  await Student.updateGlobalRankings();
  
  // Get updated student data
  student = await Student.findOne({ userId: req.user._id });

  res.json({
    success: true,
    message: 'Assignment submitted successfully!',
    data: {
      level: student.level,
      totalPoints: student.totalPoints,
      nextLevelPoints: student.nextLevelPoints,
      pointsEarned,
      newStreak: student.currentStreak,
      globalRank: student.globalRank,
      levelProgress: student.getLevelProgress()
    }
  });
}));

// @desc    Get assignment history
// @route   GET /api/students/assignments/history
// @access  Private
router.get('/assignments/history', protect, asyncHandler(async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only students can access this endpoint.'
    });
  }

  const student = await Student.findOne({ userId: req.user._id });

  if (!student) {
    return res.status(404).json({
      success: false,
      message: 'Student profile not found'
    });
  }

  res.json({
    success: true,
    data: {
      assignments: student.assignmentHistory.map(assignment => ({
        id: assignment.assignmentId,
        title: assignment.title,
        score: assignment.score,
        pointsEarned: assignment.pointsEarned,
        completedAt: assignment.completedAt
      }))
    }
  });
}));

// @desc    Get all available courses from teachers
// @route   GET /api/students/courses/available
// @access  Private
router.get('/courses/available', protect, asyncHandler(async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only students can access this endpoint.'
    });
  }

  try {
    // Import models
    const Teacher = require('../models/Teacher');
    const Course = require('../models/Course');
    
    // Get all teachers with their subjects
    const teachers = await Teacher.find({})
      .populate('userId', 'name email')
      .select('subjects userId');

    // Create courses from teacher subjects if they don't exist
    const availableCourses = [];
    
    for (const teacher of teachers) {
      if (teacher.subjects && teacher.subjects.length > 0) {
        for (const subject of teacher.subjects) {
          if (subject.isActive) {
            // Check if course already exists
            let course = await Course.findOne({
              teacherId: teacher._id,
              subject: subject.name
            });

            // Create course if it doesn't exist
            if (!course) {
              try {
                course = await Course.createFromTeacherSubject(teacher._id, subject);
              } catch (error) {
                console.error(`Error creating course for ${subject.name}:`, error);
                continue; // Skip this course if creation fails
              }
            }

            // Add to available courses
            availableCourses.push({
              id: course._id,
              title: course.title,
              instructor: teacher.userId.name,
              instructorId: teacher.userId._id,
              teacherId: teacher._id,
              description: course.description,
              price: course.pricing.price,
              currency: course.pricing.currency,
              isFree: course.pricing.isFree,
              level: course.level,
              rating: course.averageRating,
              students: course.totalStudents,
              duration: course.estimatedDuration,
              modules: course.modules.length,
              certificate: course.badges.certificate,
              thumbnail: course.thumbnail,
              bestseller: course.badges.bestseller,
              popular: course.badges.popular,
              new: course.badges.new,
              originalPrice: course.pricing.originalPrice,
              category: course.category,
              tags: course.tags
            });
          }
        }
      }
    }

    res.json({
      success: true,
      data: {
        courses: availableCourses
      }
    });
  } catch (error) {
    console.error('Error fetching available courses:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch available courses'
    });
  }
}));


module.exports = router; 