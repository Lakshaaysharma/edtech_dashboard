"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { AnimatedCounter } from "@/components/ui/animated-counter"
import { ProgressRing } from "@/components/ui/progress-ring"
import { FloatingParticles } from "@/components/ui/floating-particles"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Calendar } from "@/components/ui/calendar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  TrendingUp,
  Target,
  CalendarIcon,
  Star,
  Trophy,
  Zap,
  CheckCircle,
  Sparkles,
  Flame,
  TrendingDown,
  ArrowUp,
  Minus,
  Bell,
  Settings,
  LogOut,
  Users,
  BookOpen,
  Clock,
  Crown,
  Brain,
  Medal,
  LineChart,
  PieChart,
  CreditCard,
  ShoppingCart,
  Phone,
  Video,
  BadgeIcon as IdCard,
} from "lucide-react"

export default function StudentDashboard() {
  // All hooks at the top
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [animatedStats, setAnimatedStats] = useState({
    level: 0,
    points: 0,
    completedAssignments: 0,
    streak: 0,
    rank: 0,
  })
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [selectedMentor, setSelectedMentor] = useState<any>(null)
  const [showBookingDialog, setShowBookingDialog] = useState(false)
  const [showCourseDialog, setShowCourseDialog] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<any>(null)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [studentId, setStudentId] = useState("")
  const [purchasedCourses, setPurchasedCourses] = useState<any[]>([])
  // Add state for available courses
  const [availableCourses, setAvailableCourses] = useState<any[]>([])
  const [loadingCourses, setLoadingCourses] = useState(false)
  // Add state for profile dialog
  const [showProfileDialog, setShowProfileDialog] = useState(false)
  // Add state for edit mode and form
  const [editProfile, setEditProfile] = useState(false)
  const [editForm, setEditForm] = useState({ name: user?.name || '', email: user?.email || '' })

  // Student data state
  const [studentData, setStudentData] = useState<{
    level: number;
    points: number;
    nextLevelPoints: number;
    completedAssignments: number;
    totalAssignments: number;
    currentStreak: number;
    weeklyGoal: number;
    completedThisWeek: number;
    globalRank: number;
    classRank: number;
    progressPercentage: number;
    levelProgress: number;
    attendance: number;
  }>({
    level: 1,
    points: 0,
    nextLevelPoints: 100,
    completedAssignments: 0,
    totalAssignments: 0,
    currentStreak: 0,
    weeklyGoal: 5,
    completedThisWeek: 0,
    globalRank: 0,
    classRank: 0,
    progressPercentage: 0,
    levelProgress: 0,
    attendance: 85
  })

  // Add state for assignments
  const [availableAssignments, setAvailableAssignments] = useState<any[]>([])
  const [assignmentHistory, setAssignmentHistory] = useState<any[]>([])
  const [loadingAssignments, setLoadingAssignments] = useState(false)

  const fetchUserAndStudentData = async () => {
    setLoading(true)
    setError("")
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        setError("Not authenticated. Please log in.")
        setLoading(false)
        return
      }
      
      // Fetch user data
      const userResponse = await fetch("http://localhost:5000/api/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const userData = await userResponse.json()
      
      if (userResponse.ok && userData.success) {
        setUser(userData.data)
        
        // Fetch student dashboard data
        const studentResponse = await fetch("http://localhost:5000/api/students/dashboard", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const studentData = await studentResponse.json()
        
        if (studentResponse.ok && studentData.success) {
          setStudentData(studentData.data.student)
          // Update animated stats with real data
          setAnimatedStats({
            level: studentData.data.student.level,
            points: studentData.data.student.totalPoints,
            completedAssignments: studentData.data.student.completedAssignments,
            streak: studentData.data.student.currentStreak,
            rank: studentData.data.student.globalRank,
          })
        } else {
          console.error("Failed to fetch student data:", studentData.message)
        }

        // Fetch assignment data
        await fetchAssignmentData(token)
        
        // Fetch available courses
        await fetchAvailableCourses(token)
        
        // Fetch enrolled courses
        await fetchEnrolledCourses(token)
      } else {
        setError(userData.message || "Failed to fetch user data.")
      }
    } catch (err) {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUserAndStudentData()
  }, [])

  const fetchAssignmentData = async (token: string) => {
    setLoadingAssignments(true)
    try {
      // Fetch available assignments
      const availableResponse = await fetch("http://localhost:5000/api/students/assignments/available", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const availableData = await availableResponse.json()

      if (availableResponse.ok && availableData.success) {
        setAvailableAssignments(availableData.data.assignments)
      }

      // Fetch assignment history
      const historyResponse = await fetch("http://localhost:5000/api/students/assignments/history", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const historyData = await historyResponse.json()

      if (historyResponse.ok && historyData.success) {
        setAssignmentHistory(historyData.data.assignments)
      }
    } catch (error) {
      console.error("Failed to fetch assignment data:", error)
    } finally {
      setLoadingAssignments(false)
    }
  }

  const fetchAvailableCourses = async (token: string) => {
    setLoadingCourses(true)
    try {
      const response = await fetch("http://localhost:5000/api/students/courses/available", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()

      if (response.ok && data.success) {
        setAvailableCourses(data.data.courses)
      } else {
        console.error("Failed to fetch available courses:", data.message)
      }
    } catch (error) {
      console.error("Failed to fetch available courses:", error)
    } finally {
      setLoadingCourses(false)
    }
  }

  const fetchEnrolledCourses = async (token: string) => {
    try {
      const response = await fetch("http://localhost:5000/api/enrollments/my-courses", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()
      if (response.ok && data.success) {
        setPurchasedCourses(data.data.courses)
      } else {
        console.error('Failed to fetch enrolled courses:', data.message)
      }
    } catch (error) {
      console.error('Error fetching enrolled courses:', error)
    }
  }

  const handleAssignmentSubmit = async (assignment: any) => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        setError("Not authenticated. Please log in.")
        return
      }

      // For now, simulate assignment submission with a score
      const score = Math.floor(Math.random() * 30) + 70 // Random score between 70-100
      const pointsEarned = Math.floor((score / 100) * assignment.points)

      const response = await fetch("http://localhost:5000/api/students/assignments/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          assignmentId: assignment.id,
          title: assignment.title,
          score,
          pointsEarned,
        }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        // Refresh assignment data
        await fetchAssignmentData(token)
        // Refresh student data
        await fetchUserAndStudentData()
      } else {
        setError(data.message || "Failed to submit assignment")
      }
    } catch (error) {
      setError("Network error. Please try again.")
    }
  }

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  // Generate unique Student ID
  useEffect(() => {
    let storedStudentId = localStorage.getItem("studentId")
    if (!storedStudentId) {
      storedStudentId = `CL${Date.now().toString().slice(-6)}${Math.random().toString(36).substr(2, 3).toUpperCase()}`
      localStorage.setItem("studentId", storedStudentId)
    }
    setStudentId(storedStudentId)

    // Load enrolled courses from database
    const token = localStorage.getItem("token")
    if (token) {
      fetchEnrolledCourses(token)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedStats({
        level: studentData.level,
        points: studentData.points,
        completedAssignments: studentData.completedAssignments,
        streak: studentData.currentStreak,
        rank: studentData.globalRank,
      })
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const handleMentorBooking = (mentor: any) => {
    setSelectedMentor(mentor)
    setShowBookingDialog(true)
  }

  const handleCourseEnroll = (course: any) => {
    setSelectedCourse(course)
    setShowCourseDialog(true)
  }

  const handleCoursePurchase = async () => {
    if (selectedCourse) {
      try {
        const token = localStorage.getItem("token")
        if (!token) {
          console.error('No token found')
          return
        }

        const response = await fetch("http://localhost:5000/api/enrollments/enroll", {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            courseId: selectedCourse.id,
            paymentInfo: selectedCourse.isFree ? null : {
              method: 'credit_card',
              transactionId: `TXN-${Date.now()}`
            }
          }),
        })

        const data = await response.json()
        if (response.ok && data.success) {
          // Refresh enrolled courses from database
          await fetchEnrolledCourses(token)
          setShowCourseDialog(false)
          // Show success message
          console.log('Successfully enrolled in course')
        } else {
          console.error('Failed to enroll:', data.message)
          // Show user-friendly error message
          alert(`Enrollment failed: ${data.message}`)
        }
      } catch (error) {
        console.error('Error enrolling in course:', error)
      }
    }
  }

  const initializeTestData = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) return

      const response = await fetch("http://localhost:5000/api/students/init-test-data", {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json()
      if (response.ok && data.success) {
        // Refresh the page to show updated data
        window.location.reload()
      }
    } catch (error) {
      console.error('Failed to initialize test data:', error)
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <ArrowUp className="w-4 h-4 text-green-400" />
      case "down":
        return <TrendingDown className="w-4 h-4 text-red-400" />
      default:
        return <Minus className="w-4 h-4 text-yellow-400" />
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }
  if (error) {
    return <div className="flex items-center justify-center min-h-screen text-red-500">{error}</div>
  }
  if (!user) {
    return <div className="flex items-center justify-center min-h-screen">No user data found.</div>
  }

  const aiAssessmentResults = {
    overallScore: 87,
    strengths: [
      { area: "Logical Reasoning", score: 95, description: "Exceptional problem-solving abilities" },
      { area: "Analytical Thinking", score: 92, description: "Strong data interpretation skills" },
      { area: "Technical Aptitude", score: 88, description: "Quick to learn new technologies" },
      { area: "Creative Problem Solving", score: 85, description: "Innovative approach to challenges" },
    ],
    weaknesses: [
      {
        area: "Public Speaking",
        score: 62,
        description: "Needs improvement in presentation skills",
        improvement: "Practice with Toastmasters or join speaking clubs",
      },
      {
        area: "Team Leadership",
        score: 68,
        description: "Developing leadership capabilities",
        improvement: "Take on small team projects to build experience",
      },
      {
        area: "Time Management",
        score: 71,
        description: "Room for better organization",
        improvement: "Use productivity tools and time-blocking techniques",
      },
    ],
    recommendedCareer: "AI/ML Engineer",
    careerMatch: 94,
  }

  const performanceData = {
    weeklyProgress: [] as any[],
    subjectPerformance: [] as any[],
  }

  const completedTests: any[] = []

  const leaderboard: any[] = []

  const mentors = [
    {
      id: 1,
      name: "Dr. Sarah Kim",
      title: "Senior AI Engineer at Google",
      expertise: ["Machine Learning", "Deep Learning", "Python"],
      rating: 4.9,
      sessions: 150,
      price: 120,
      avatar: "SK",
      nextAvailable: "Tomorrow 2:00 PM",
      bio: "10+ years in AI/ML with expertise in neural networks and computer vision.",
      specialties: ["Career Guidance", "Technical Mentoring", "Interview Prep"],
      responseTime: "< 2 hours",
      languages: ["English", "Korean"],
    },
    {
      id: 2,
      name: "Marcus Johnson",
      title: "Full Stack Developer at Meta",
      expertise: ["React", "Node.js", "System Design"],
      rating: 4.8,
      sessions: 200,
      price: 100,
      avatar: "MJ",
      nextAvailable: "Dec 12, 3:00 PM",
      bio: "Expert in modern web development and scalable system architecture.",
      specialties: ["Code Review", "System Design", "Career Transition"],
      responseTime: "< 4 hours",
      languages: ["English", "Spanish"],
    },
    {
      id: 3,
      name: "Lisa Zhang",
      title: "Product Manager at Spotify",
      expertise: ["Product Strategy", "User Research", "Analytics"],
      rating: 4.9,
      sessions: 120,
      price: 110,
      avatar: "LZ",
      nextAvailable: "Dec 13, 1:00 PM",
      bio: "Specialized in product growth and user experience optimization.",
      specialties: ["Product Strategy", "User Research", "Career Planning"],
      responseTime: "< 1 hour",
      languages: ["English", "Mandarin"],
    },
  ]

  const courses = availableCourses



  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      {/* Enhanced Header */}
      <header className="relative z-10 glass-card border-b border-white/10">
        <div className="container mx-auto px-6 py-8 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center neon-glow float-animation hover-scale">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold gradient-text">CareerLaunch</h1>
              <p className="text-sm text-gray-400 font-medium">Student Dashboard</p>
            </div>
          </Link>

          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-4">
              {/* Profile Dialog Trigger */}
              <Dialog open={showProfileDialog} onOpenChange={setShowProfileDialog}>
                <DialogTrigger asChild>
                  <div className="cursor-pointer" onClick={() => setShowProfileDialog(true)}>
                    <Avatar className="w-16 h-16 border-3 border-blue-500/30 hover-lift">
                      <AvatarImage src="/placeholder.svg?height=64&width=64" />
                      <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xl font-bold">
                        {user.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'ST'}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </DialogTrigger>
                <DialogContent className="bg-gray-900 border-gray-700 max-w-md">
                  <DialogHeader className="text-center">
                    <DialogTitle className="text-2xl gradient-text flex items-center justify-center">
                      <Users className="w-6 h-6 mr-2" />
                      Profile Details
                    </DialogTitle>
                  </DialogHeader>
                  
                  <div className="space-y-6 px-4">
                    {/* Combined Profile Information */}
                    <div className="p-6 glass-card rounded-lg border border-white/10">
                      <div className="flex flex-col items-center space-y-4 mb-6">
                        <Avatar className="w-20 h-20 border-2 border-blue-500/30">
                          <AvatarImage src="/placeholder.svg?height=80&width=80" />
                          <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-2xl font-bold">
                            {user.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'ST'}
                          </AvatarFallback>
                        </Avatar>
                      </div>

                      <div className="space-y-4">
                        {editProfile ? (
                          <form className="space-y-4" onSubmit={e => { e.preventDefault(); setUser({ ...user, ...editForm }); setEditProfile(false); }}>
                            <div>
                              <label className="block text-gray-400 mb-2 text-center">Full Name</label>
                              <input
                                className="w-full px-3 py-2 rounded-lg bg-gray-800 text-white border border-gray-600 focus:border-blue-500 outline-none transition-colors text-center"
                                value={editForm.name}
                                onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-gray-400 mb-2 text-center">Email Address</label>
                              <input
                                className="w-full px-3 py-2 rounded-lg bg-gray-800 text-white border border-gray-600 focus:border-blue-500 outline-none transition-colors text-center"
                                value={editForm.email}
                                onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                                required
                              />
                            </div>
                            <div className="flex gap-3 pt-2">
                              <Button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Save Changes
                              </Button>
                              <Button type="button" variant="outline" onClick={() => setEditProfile(false)} className="border-gray-600 text-gray-300 hover:bg-white/10">
                                Cancel
                              </Button>
                            </div>
                          </form>
                        ) : (
                          <>
                            <div className="text-center">
                              <label className="block text-gray-400 mb-1">Full Name</label>
                              <p className="text-white font-medium">{user.name}</p>
                            </div>
                            <div className="text-center">
                              <label className="block text-gray-400 mb-1">Email Address</label>
                              <p className="text-white font-medium text-sm">{user.email}</p>
                            </div>
                            <div className="text-center">
                              <label className="block text-gray-400 mb-1">Student ID</label>
                              <p className="text-white font-medium font-mono">{studentId}</p>
                            </div>
                            <Button 
                              onClick={() => { setEditForm({ name: user.name, email: user.email }); setEditProfile(true); }}
                              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                            >
                              <Settings className="w-4 h-4 mr-2" />
                              Edit Profile
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              <div>
                <p className="font-medium text-white text-xl">{user.name}</p>
              </div>

              <Button variant="ghost" size="sm" className="hover-scale">
                <LogOut className="w-5 h-5 text-gray-400 hover:text-white transition-colors" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Enhanced Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-pink-900/20">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div
          className="absolute w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"
          style={{
            top: "10%",
            left: "10%",
            transform: `translate(${mousePosition.x * 0.01}px, ${mousePosition.y * 0.01}px)`,
          }}
        ></div>
        <div
          className="absolute w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000"
          style={{
            bottom: "10%",
            right: "10%",
            transform: `translate(${mousePosition.x * -0.01}px, ${mousePosition.y * -0.01}px)`,
          }}
        ></div>
      </div>

            <div className="relative z-10 container mx-auto px-6 py-12">
        {/* Enhanced Welcome Section with Calendar on the right */}
        <div className="mb-12 slide-up-animation flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="flex-1">
            <h2 className="text-6xl font-bold gradient-text mb-4 text-glow">Welcome back, {user.name}!</h2>
            <p className="text-2xl text-gray-300 mb-6">Continue your journey to career excellence</p>
            
            {/* Student Details Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="glass-card border border-white/10 p-4 rounded-lg">
                <div className="flex items-center space-x-3 mb-3">
                  <IdCard className="w-5 h-5 text-blue-400" />
                  <h3 className="font-semibold text-white">Student Information</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Student ID:</span>
                    <span className="text-white font-mono">{studentId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Current Level:</span>
                    <span className="text-blue-400 font-semibold">{studentData.level || 1}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Points:</span>
                    <span className="text-yellow-400 font-semibold">{studentData.points?.toLocaleString() || '0'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Global Rank:</span>
                    <span className="text-purple-400 font-semibold">#{studentData.globalRank || 0}</span>
                  </div>
                </div>
              </div>

              <div className="glass-card border border-white/10 p-4 rounded-lg">
                <div className="flex items-center space-x-3 mb-3">
                  <BookOpen className="w-5 h-5 text-green-400" />
                  <h3 className="font-semibold text-white">Learning Progress</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Assignments:</span>
                    <span className="text-white">{studentData.completedAssignments || 0}/{studentData.totalAssignments || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Completion Rate:</span>
                    <span className="text-green-400 font-semibold">
                      {studentData.totalAssignments > 0 ? Math.round((studentData.completedAssignments / studentData.totalAssignments) * 100) : 0}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Current Streak:</span>
                    <span className="text-orange-400 font-semibold">{studentData.currentStreak || 0} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Weekly Goal:</span>
                    <span className="text-blue-400 font-semibold">{studentData.completedThisWeek || 0}/{studentData.weeklyGoal || 5}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Course Enrollment Status */}
            {purchasedCourses.length > 0 && (
              <div className="glass-card border border-green-500/20 p-4 rounded-lg bg-green-500/5">
                <div className="flex items-center space-x-3 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <h3 className="font-semibold text-white">Active Enrollments</h3>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">
                    {purchasedCourses.length} Course{purchasedCourses.length > 1 ? "s" : ""} Enrolled
                  </span>
                  <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                    Active
                  </Badge>
                </div>
                <div className="mt-2 text-xs text-gray-400">
                  Latest: {purchasedCourses[purchasedCourses.length - 1]?.title}
                </div>
              </div>
            )}

            {/* Test Data Initialization (Development Only) */}
            {process.env.NODE_ENV === 'development' && (!studentData.points || studentData.points === 0) && (
              <div className="mt-4">
                <Button 
                  onClick={initializeTestData}
                  variant="outline"
                  className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                >
                  🚀 Initialize Test Data
                </Button>
              </div>
            )}
          </div>
          
          {/* Calendar positioned on the right */}
          <div className="md:w-80">
            <div className="glass-card border border-white/10 p-4 rounded-xl shadow-md">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="rounded-lg border border-white/10 bg-black/80 text-white w-full"
                modifiers={{ today: new Date() }}
                modifiersClassNames={{ today: 'bg-blue-500/20 text-blue-400 font-bold' }}
              />
            </div>
          </div>
        </div>

        {/* Enhanced Stats Overview */}
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          <Card className="glass-card-hover group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardContent className="pt-8 relative z-10">
              <div className="flex items-center justify-between">
                <div>
                  <AnimatedCounter end={animatedStats.level || 1} className="text-5xl font-bold text-white" />
                  <p className="text-gray-400 font-medium">Current Level</p>
                </div>
                <ProgressRing progress={studentData.levelProgress || 0} size={80}>
                  <Target className="w-8 h-8 text-blue-400" />
                </ProgressRing>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card-hover group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardContent className="pt-8 relative z-10">
              <div className="flex items-center justify-between">
                <div>
                  <AnimatedCounter end={animatedStats.points || 0} className="text-5xl font-bold text-white" />
                  <p className="text-gray-400 font-medium">Total Points</p>
                </div>
                <div className="relative">
                  <Star className="w-16 h-16 text-yellow-400 group-hover:neon-glow transition-all duration-300" />
                  <Sparkles className="w-6 h-6 text-yellow-300 absolute -top-2 -right-2 animate-pulse" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card-hover group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardContent className="pt-8 relative z-10">
              <div className="flex items-center justify-between">
                <div>
                  <AnimatedCounter end={animatedStats.completedAssignments || 0} className="text-5xl font-bold text-white" />
                  <p className="text-gray-400 font-medium">Completed</p>
                </div>
                <CheckCircle className="w-16 h-16 text-green-400 group-hover:neon-glow transition-all duration-300" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card-hover group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardContent className="pt-8 relative z-10">
              <div className="flex items-center justify-between">
                <div>
                  <AnimatedCounter end={studentData?.attendance || 0} className="text-5xl font-bold text-white" />
                  <p className="text-gray-400 font-medium">Attendance %</p>
                </div>
                <Users className="w-16 h-16 text-blue-400 group-hover:neon-glow transition-all duration-300" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="performance" className="space-y-8">
          <TabsList className="grid w-full grid-cols-5 bg-gray-800/50 p-1">
            <TabsTrigger value="performance" className="data-[state=active]:bg-blue-600">
              Performance
            </TabsTrigger>
            <TabsTrigger value="assignments" className="data-[state=active]:bg-green-600">
              Assignments
            </TabsTrigger>
            <TabsTrigger value="ranking" className="data-[state=active]:bg-orange-600">
              Ranking
            </TabsTrigger>
            <TabsTrigger value="mentors" className="data-[state=active]:bg-pink-600">
              Mentors
            </TabsTrigger>
            <TabsTrigger value="courses" className="data-[state=active]:bg-indigo-600">
              Courses
            </TabsTrigger>
          </TabsList>

          <TabsContent value="performance" className="space-y-6">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-2xl gradient-text flex items-center">
                  <LineChart className="w-6 h-6 mr-2" />
                  Performance Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <p className="text-gray-400 text-lg">No performance data available yet.</p>
                  <p className="text-gray-500 text-sm mt-2">Complete assignments to see your performance metrics.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="assignments" className="space-y-6">
            {/* Available Assignments */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-2xl gradient-text flex items-center">
                  <BookOpen className="w-6 h-6 mr-2" />
                  Available Assignments
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingAssignments ? (
                  <div className="text-center py-8">
                    <p className="text-gray-400">Loading assignments...</p>
                  </div>
                ) : availableAssignments.length > 0 ? (
                  <div className="space-y-4">
                    {availableAssignments.map((assignment, index) => (
                      <div key={index} className="p-4 glass-card rounded-lg hover:bg-white/5 transition-all duration-300">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-white text-lg">{assignment.title}</h4>
                            <p className="text-sm text-gray-400">{assignment.subject} • {assignment.teacherName}</p>
                            <p className="text-sm text-gray-300 mt-1">{assignment.description}</p>
                          </div>
                          <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                            {assignment.points} points
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                          <div>
                            <p className="text-gray-400">Due Date</p>
                            <p className="font-medium text-white">
                              {new Date(assignment.dueDate).toLocaleDateString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-400">Type</p>
                            <p className="font-medium text-white capitalize">{assignment.type}</p>
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          className="bg-gradient-to-r from-blue-600 to-purple-600"
                          onClick={() => handleAssignmentSubmit(assignment)}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Submit Assignment
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-400 text-lg">No available assignments</p>
                    <p className="text-gray-500 text-sm mt-2">Teachers will create assignments for you to complete.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Assignment History */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-2xl gradient-text flex items-center">
                  <CheckCircle className="w-6 h-6 mr-2" />
                  Assignment History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingAssignments ? (
                  <div className="text-center py-8">
                    <p className="text-gray-400">Loading history...</p>
                  </div>
                ) : assignmentHistory.length > 0 ? (
                  <div className="space-y-4">
                    {assignmentHistory.map((assignment, index) => (
                      <div key={index} className="p-4 glass-card rounded-lg hover:bg-white/5 transition-all duration-300">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-white text-lg">{assignment.title}</h4>
                            <p className="text-sm text-gray-400">
                              {new Date(assignment.completedAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center space-x-3">
                              <Badge className="bg-green-500/20 text-green-300 border-green-500/30 text-lg px-3 py-1">
                                {assignment.score}%
                              </Badge>
                              <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                                +{assignment.pointsEarned} pts
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <Progress value={assignment.score} className="h-3" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-400 text-lg">No completed assignments yet</p>
                    <p className="text-gray-500 text-sm mt-2">Complete assignments to see your history here.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ranking" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-2xl gradient-text flex items-center">
                    <Trophy className="w-6 h-6 mr-2" />
                    Global Leaderboard
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <p className="text-gray-400 text-lg">No leaderboard data available yet.</p>
                    <p className="text-gray-500 text-sm mt-2">Complete assignments to see rankings.</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-2xl gradient-text flex items-center">
                    <Medal className="w-6 h-6 mr-2" />
                    Your Rankings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="text-center p-6 glass-card rounded-lg">
                      <Trophy className="w-16 h-16 text-purple-400 mx-auto mb-4" />
                      <div className="text-4xl font-bold text-white mb-2">#{studentData?.globalRank || 0}</div>
                      <p className="text-gray-400">Global Ranking</p>
                    </div>

                    <div className="text-center p-6 glass-card rounded-lg">
                      <Crown className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
                      <div className="text-4xl font-bold text-white mb-2">#{studentData?.classRank || 0}</div>
                      <p className="text-gray-400">Class Ranking</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="mentors" className="space-y-6">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-3xl gradient-text flex items-center">
                  <Users className="w-8 h-8 mr-3" />
                  Connect with Expert Mentors
                </CardTitle>
                <p className="text-gray-300 text-lg mt-2">Get personalized guidance from industry professionals</p>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  {mentors.map((mentor) => (
                    <Card key={mentor.id} className="glass-card-hover group">
                      <CardContent className="pt-6">
                        <div className="text-center mb-4">
                          <Avatar className="w-20 h-20 mx-auto mb-4 border-2 border-blue-500/30">
                            <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xl">
                              {mentor.avatar}
                            </AvatarFallback>
                          </Avatar>
                          <h3 className="font-bold text-white text-xl mb-1">{mentor.name}</h3>
                          <p className="text-sm text-gray-400 mb-2">{mentor.title}</p>
                          <div className="flex items-center justify-center space-x-2 mb-3">
                            <div className="flex items-center">
                              <Star className="w-4 h-4 text-yellow-400 mr-1" />
                              <span className="text-white font-medium">{mentor.rating}</span>
                            </div>
                            <span className="text-gray-400">•</span>
                            <span className="text-gray-400">{mentor.sessions} sessions</span>
                          </div>
                        </div>

                        <div className="space-y-3 mb-4">
                          <div>
                            <p className="text-sm font-medium text-gray-300 mb-1">Expertise:</p>
                            <div className="flex flex-wrap gap-1">
                              {mentor.expertise.map((skill, index) => (
                                <Badge key={index} className="bg-blue-500/20 text-blue-300 border-blue-500/30 text-xs">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div>
                            <p className="text-sm font-medium text-gray-300 mb-1">Specialties:</p>
                            <div className="flex flex-wrap gap-1">
                              {mentor.specialties.map((specialty, index) => (
                                <Badge
                                  key={index}
                                  className="bg-purple-500/20 text-purple-300 border-purple-500/30 text-xs"
                                >
                                  {specialty}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div className="text-sm text-gray-400">
                            <div className="flex items-center mb-1">
                              <Clock className="w-4 h-4 mr-2" />
                              Response: {mentor.responseTime}
                            </div>
                            <div>Next available: {mentor.nextAvailable}</div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between mb-4">
                          <div className="text-center">
                            <div className="text-2xl font-bold text-white">${mentor.price}</div>
                            <div className="text-xs text-gray-400">per hour</div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-gray-400">Languages:</div>
                            <div className="text-sm text-white">{mentor.languages.join(", ")}</div>
                          </div>
                        </div>

                        <Button
                          onClick={() => handleMentorBooking(mentor)}
                          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                        >
                          <CalendarIcon className="w-4 h-4 mr-2" />
                          Book Session
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="courses" className="space-y-6">
            {/* Purchased Courses Section */}
            {purchasedCourses.length > 0 && (
              <Card className="glass-card border-2 border-green-500/30">
                <CardHeader>
                  <CardTitle className="text-3xl gradient-text flex items-center">
                    <CheckCircle className="w-8 h-8 mr-3 text-green-400" />
                    Your Enrolled Courses
                  </CardTitle>
                  <p className="text-gray-300 text-lg mt-2">Continue your learning journey</p>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6 mb-8">
                    {purchasedCourses.map((course, index) => (
                      <Card key={index} className="glass-card-hover border border-green-500/20">
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between mb-4">
                            <div className="text-4xl">{course.thumbnail}</div>
                            <Badge className="bg-green-500/20 text-green-300 border-green-500/30">Enrolled</Badge>
                          </div>
                          <h3 className="font-bold text-white text-xl mb-2">{course.title}</h3>
                          <p className="text-sm text-gray-400 mb-4">by {course.instructor}</p>

                          <div className="mb-4">
                            <div className="flex justify-between text-sm mb-2">
                              <span className="text-gray-300">Progress</span>
                              <span className="text-white">{course.progress}%</span>
                            </div>
                            <Progress value={course.progress} className="h-3" />
                          </div>

                          <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
                            <span>Student ID: {course.studentId}</span>
                            <span>Purchased: {new Date(course.purchaseDate).toLocaleDateString()}</span>
                          </div>

                          <Button className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700">
                            Continue Learning
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Available Courses */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-3xl gradient-text flex items-center">
                  <BookOpen className="w-8 h-8 mr-3" />
                  Courses You Can Purchase
                </CardTitle>
                <p className="text-gray-300 text-lg mt-2">Expand your skills with premium courses</p>
              </CardHeader>
              <CardContent>
                {loadingCourses ? (
                  <div className="text-center py-8">
                    <p className="text-gray-400">Loading available courses...</p>
                  </div>
                ) : courses.length > 0 ? (
                  <div className="grid md:grid-cols-2 gap-6">
                    {courses.map((course) => (
                                          <Card key={course.id} className="glass-card-hover group relative overflow-hidden">
                        {course.bestseller && (
                          <Badge className="absolute top-4 left-4 bg-orange-500 text-white z-10">Bestseller</Badge>
                        )}
                        {course.popular && (
                          <Badge className="absolute top-4 left-4 bg-purple-500 text-white z-10">Popular</Badge>
                        )}
                        {course.new && <Badge className="absolute top-4 left-4 bg-green-500 text-white z-10">New</Badge>}

                        {/* Price Badge */}
                        <div className="absolute top-4 right-4 z-10">
                          {course.isFree ? (
                            <Badge className="bg-green-500 text-white">Free</Badge>
                          ) : (
                            <Badge className="bg-purple-500 text-white">
                              {course.currency === 'USD' ? '$' : 
                               course.currency === 'EUR' ? '€' : 
                               course.currency === 'GBP' ? '£' : 
                               course.currency === 'INR' ? '₹' : '$'}
                              {course.price}
                            </Badge>
                          )}
                        </div>

                        <CardContent className="pt-6">
                        <div className="text-center mb-4">
                          <div className="text-6xl mb-4">{course.thumbnail}</div>
                          <h3 className="font-bold text-white text-xl mb-2">{course.title}</h3>
                          <p className="text-sm text-gray-400 mb-2">by {course.instructor}</p>
                        </div>

                        <div className="space-y-3 mb-4">
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center space-x-2">
                              <span className="text-yellow-400">★</span>
                              <span className="text-white">{course.rating}</span>
                              <span className="text-gray-400">({course.students} students)</span>
                            </div>
                            <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">{course.level}</Badge>
                          </div>

                          <p className="text-sm text-gray-300">{course.description}</p>

                          <div className="flex justify-between text-xs text-gray-400">
                            <div>⏱️ {course.duration}</div>
                            <div>📚 {course.modules} modules</div>
                            {course.certificate && <div>🏆 Certificate</div>}
                          </div>
                        </div>

                        <div className="flex items-center justify-between mb-4">
                          <div>
                            {course.isFree ? (
                              <div className="flex items-center space-x-2">
                                <span className="text-2xl font-bold text-green-400">Free</span>
                                <Badge className="bg-green-500/20 text-green-300 border-green-500/30">Free Course</Badge>
                              </div>
                            ) : (
                              <>
                                <div className="flex items-center space-x-2">
                                  <span className="text-2xl font-bold text-white">
                                    {course.currency === 'USD' ? '$' : 
                                     course.currency === 'EUR' ? '€' : 
                                     course.currency === 'GBP' ? '£' : 
                                     course.currency === 'INR' ? '₹' : '$'}
                                    {course.price}
                                  </span>
                                  {course.originalPrice > course.price && (
                                    <span className="text-lg text-gray-400 line-through">
                                      {course.currency === 'USD' ? '$' : 
                                       course.currency === 'EUR' ? '€' : 
                                       course.currency === 'GBP' ? '£' : 
                                       course.currency === 'INR' ? '₹' : '$'}
                                      {course.originalPrice}
                                    </span>
                                  )}
                                </div>
                                {course.originalPrice > course.price && (
                                  <div className="text-xs text-green-400">
                                    Save {course.currency === 'USD' ? '$' : 
                                          course.currency === 'EUR' ? '€' : 
                                          course.currency === 'GBP' ? '£' : 
                                          course.currency === 'INR' ? '₹' : '$'}
                                    {course.originalPrice - course.price}
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </div>

                        <Button
                          onClick={() => handleCourseEnroll(course)}
                          className={`w-full ${
                            course.isFree 
                              ? 'bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700'
                              : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
                          }`}
                        >
                          {course.isFree ? (
                            <>
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Enroll Free
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="w-4 h-4 mr-2" />
                              Purchase Course
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <BookOpen className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">No courses available</p>
                  <p className="text-gray-500 text-sm mt-2">Teachers will create courses for you to enroll in.</p>
                </div>
              )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Mentor Booking Dialog */}
      <Dialog open={showBookingDialog} onOpenChange={setShowBookingDialog}>
        <DialogContent className="glass-card border border-white/20 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl gradient-text">Book a Session with {selectedMentor?.name}</DialogTitle>
            <DialogDescription className="text-gray-300">
              Schedule a personalized mentoring session to accelerate your career growth
            </DialogDescription>
          </DialogHeader>

          {selectedMentor && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4 p-4 glass-card rounded-lg">
                <Avatar className="w-16 h-16 border-2 border-blue-500/30">
                  <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-lg">
                    {selectedMentor.avatar}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-bold text-white text-lg">{selectedMentor.name}</h3>
                  <p className="text-gray-400">{selectedMentor.title}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <Star className="w-4 h-4 text-yellow-400" />
                    <span className="text-white">{selectedMentor.rating}</span>
                    <span className="text-gray-400">• ${selectedMentor.price}/hour</span>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <Label className="text-white mb-2 block">Select Date</Label>
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    className="glass-card rounded-lg border border-white/20"
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <Label className="text-white mb-2 block">Session Type</Label>
                    <Select>
                      <SelectTrigger className="glass-card border-white/20">
                        <SelectValue placeholder="Choose session type" />
                      </SelectTrigger>
                      <SelectContent className="glass-card border-white/20">
                        <SelectItem value="career-guidance">Career Guidance</SelectItem>
                        <SelectItem value="technical-review">Technical Review</SelectItem>
                        <SelectItem value="interview-prep">Interview Prep</SelectItem>
                        <SelectItem value="project-feedback">Project Feedback</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-white mb-2 block">Preferred Time</Label>
                    <Select>
                      <SelectTrigger className="glass-card border-white/20">
                        <SelectValue placeholder="Select time slot" />
                      </SelectTrigger>
                      <SelectContent className="glass-card border-white/20">
                        <SelectItem value="09:00">9:00 AM</SelectItem>
                        <SelectItem value="10:00">10:00 AM</SelectItem>
                        <SelectItem value="11:00">11:00 AM</SelectItem>
                        <SelectItem value="14:00">2:00 PM</SelectItem>
                        <SelectItem value="15:00">3:00 PM</SelectItem>
                        <SelectItem value="16:00">4:00 PM</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-white mb-2 block">Session Duration</Label>
                    <Select>
                      <SelectTrigger className="glass-card border-white/20">
                        <SelectValue placeholder="Select duration" />
                      </SelectTrigger>
                      <SelectContent className="glass-card border-white/20">
                        <SelectItem value="30">30 minutes - ${selectedMentor.price / 2}</SelectItem>
                        <SelectItem value="60">60 minutes - ${selectedMentor.price}</SelectItem>
                        <SelectItem value="90">90 minutes - ${selectedMentor.price * 1.5}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-white mb-2 block">Communication Method</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                        <Video className="w-4 h-4 mr-2" />
                        Video Call
                      </Button>
                      <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                        <Phone className="w-4 h-4 mr-2" />
                        Phone Call
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-white mb-2 block">Session Goals (Optional)</Label>
                <Textarea
                  placeholder="What would you like to focus on during this session?"
                  className="glass-card border-white/20 text-white placeholder-gray-400"
                />
              </div>

              <div className="flex space-x-4">
                <Button
                  variant="outline"
                  onClick={() => setShowBookingDialog(false)}
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-white/10"
                >
                  Cancel
                </Button>
                <Button className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Book & Pay ${selectedMentor.price}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Course Purchase Dialog */}
      <Dialog open={showCourseDialog} onOpenChange={setShowCourseDialog}>
        <DialogContent className="glass-card border border-white/20 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl gradient-text">Purchase Course</DialogTitle>
            <DialogDescription className="text-gray-300">
              Enroll in this course and get lifetime access to all materials
            </DialogDescription>
          </DialogHeader>

          {selectedCourse && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4 p-4 glass-card rounded-lg">
                <div className="text-6xl">{selectedCourse.thumbnail}</div>
                <div>
                  <h3 className="font-bold text-white text-xl">{selectedCourse.title}</h3>
                  <p className="text-gray-400">by {selectedCourse.instructor}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    <Star className="w-4 h-4 text-yellow-400" />
                    <span className="text-white">{selectedCourse.rating}</span>
                    <span className="text-gray-400">• {selectedCourse.students} students</span>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-white mb-3">Course Details</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Duration:</span>
                      <span className="text-white">{selectedCourse.duration}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Level:</span>
                      <span className="text-white">{selectedCourse.level}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Modules:</span>
                      <span className="text-white">{selectedCourse.modules}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Certificate:</span>
                      <span className="text-green-400">✓ Included</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Lifetime Access:</span>
                      <span className="text-green-400">✓ Yes</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-white mb-3">Pricing</h4>
                  {selectedCourse.isFree ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-white font-semibold">Price:</span>
                        <span className="text-2xl font-bold text-green-400">Free</span>
                      </div>
                      <div className="p-3 bg-green-500/10 rounded border border-green-500/20">
                        <p className="text-sm text-green-300">
                          🎉 This course is completely free! No payment required.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Original Price:</span>
                        <span className="text-gray-400 line-through">${selectedCourse.originalPrice}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Discount:</span>
                        <span className="text-green-400">-${selectedCourse.originalPrice - selectedCourse.price}</span>
                      </div>
                      <div className="border-t border-white/20 pt-2">
                        <div className="flex items-center justify-between">
                          <span className="text-white font-semibold">Total:</span>
                          <span className="text-2xl font-bold text-white">${selectedCourse.price}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-4 p-3 bg-blue-500/10 rounded border border-blue-500/20">
                    <p className="text-sm text-blue-300">
                      💡 Your unique Student ID ({studentId}) will be linked to this course for tracking progress and
                      certification.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 glass-card rounded-lg">
                <h4 className="font-semibold text-white mb-2">What's Included:</h4>
                <ul className="space-y-1 text-sm text-gray-300">
                  <li>✓ {selectedCourse.modules} comprehensive modules</li>
                  <li>✓ Hands-on projects and exercises</li>
                  <li>✓ Certificate of completion</li>
                  <li>✓ Lifetime access to course materials</li>
                  <li>✓ Access to course community</li>
                  <li>✓ Regular content updates</li>
                </ul>
              </div>

              <div className="flex space-x-4">
                <Button
                  variant="outline"
                  onClick={() => setShowCourseDialog(false)}
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-white/10"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCoursePurchase}
                  className={`flex-1 ${
                    selectedCourse.isFree 
                      ? 'bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700'
                      : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
                  }`}
                >
                  {selectedCourse.isFree ? (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Enroll Free
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4 mr-2" />
                      Purchase for ${selectedCourse.price}
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
