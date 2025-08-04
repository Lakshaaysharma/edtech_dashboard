"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  TrendingUp,
  Users,
  BookOpen,
  BarChart3,
  Plus,
  Calendar,
  CheckCircle,
  AlertCircle,
  Search,
  Filter,
  Send,
  FileText,
  Award,
  Target,
} from "lucide-react"

export default function TeacherDashboard() {
  // All hooks at the top!
  const [user, setUser] = useState<any>(null)
  const [teacherData, setTeacherData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [showCreateAssignment, setShowCreateAssignment] = useState(false)
  const [newAssignment, setNewAssignment] = useState({
    title: "",
    description: "",
    subject: "",
    dueDate: "",
    points: "",
    type: "homework",
    assignToAll: true,
    selectedStudents: [] as string[]
  })
  // Add state for profile dialog
  const [showProfileDialog, setShowProfileDialog] = useState(false)
  // Add state for assignments
  const [assignments, setAssignments] = useState<any[]>([])
  const [loadingAssignments, setLoadingAssignments] = useState(false)
  // Add state for available students
  const [availableStudents, setAvailableStudents] = useState<any[]>([])
  const [loadingStudents, setLoadingStudents] = useState(false)
  // Add state for enrolled students in selected subject
  const [enrolledStudents, setEnrolledStudents] = useState<any[]>([])
  const [loadingEnrolledStudents, setLoadingEnrolledStudents] = useState(false)
  // Add state for student profile dialog
  const [showStudentProfileDialog, setShowStudentProfileDialog] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<any>(null)
  // Add state for subject selection modal
  const [showSubjectSelectionModal, setShowSubjectSelectionModal] = useState(false)
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([])
  const [customSubject, setCustomSubject] = useState("")
  const [availableSubjects] = useState([
    { id: 'web-development', name: 'Web Development', category: 'Programming' },
    { id: 'data-science', name: 'Data Science', category: 'Analytics' },
    { id: 'machine-learning', name: 'Machine Learning', category: 'AI' },
    { id: 'ui-ux-design', name: 'UI/UX Design', category: 'Design' },
    { id: 'mobile-development', name: 'Mobile Development', category: 'Programming' },
    { id: 'cybersecurity', name: 'Cybersecurity', category: 'Security' },
    { id: 'cloud-computing', name: 'Cloud Computing', category: 'Infrastructure' },
    { id: 'database-management', name: 'Database Management', category: 'Data' },
    { id: 'software-testing', name: 'Software Testing', category: 'Quality Assurance' },
    { id: 'devops', name: 'DevOps', category: 'Operations' },
    { id: 'blockchain', name: 'Blockchain', category: 'Emerging Tech' },
    { id: 'artificial-intelligence', name: 'Artificial Intelligence', category: 'AI' }
  ])
  // Add state for selected subject
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null)
  // Add state for pricing modal
  const [showPricingModal, setShowPricingModal] = useState(false)
  const [selectedSubjectForPricing, setSelectedSubjectForPricing] = useState<any>(null)
  const [pricingData, setPricingData] = useState({
    price: 0,
    currency: 'USD',
    isFree: true,
    description: ''
  })
  // Add state for filtering and search
  const [searchTerm, setSearchTerm] = useState("")
  const [filterSubject, setFilterSubject] = useState<string>("all")
  const [showFilterDropdown, setShowFilterDropdown] = useState(false)
  // Add state for assignment filtering and search
  const [assignmentSearchTerm, setAssignmentSearchTerm] = useState("")
  const [assignmentFilterSubject, setAssignmentFilterSubject] = useState<string>("all")
  const [showAssignmentFilterDropdown, setShowAssignmentFilterDropdown] = useState(false)

  const fetchAssignmentData = async (token: string) => {
    setLoadingAssignments(true)
    try {
      const response = await fetch("http://localhost:5000/api/teachers/assignments/all", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()

      if (response.ok && data.success) {
        setAssignments(data.data.assignments)
      } else {
        console.error("Failed to fetch assignments:", data.message)
        // Don't set error here, just log it
      }
    } catch (error) {
      console.error("Failed to fetch assignment data:", error)
      // Don't set error here, just log it
    } finally {
      setLoadingAssignments(false)
    }
  }

  const fetchAvailableStudents = async (token: string) => {
    setLoadingStudents(true)
    try {
      console.log('Fetching students with token:', !!token)
      const response = await fetch("http://localhost:5000/api/teachers/students", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      console.log('Students API response:', data)

      if (response.ok && data.success) {
        console.log('Setting available students:', data.data.students)
        setAvailableStudents(data.data.students)
      } else {
        console.error("Failed to fetch students:", data.message)
      }
    } catch (error) {
      console.error("Failed to fetch students data:", error)
    } finally {
      setLoadingStudents(false)
    }
  }

  const fetchEnrolledStudents = async (token: string, subjectName: string) => {
    setLoadingEnrolledStudents(true)
    try {
      console.log('Fetching enrolled students for subject:', subjectName)
      const response = await fetch(`http://localhost:5000/api/teachers/subjects/${encodeURIComponent(subjectName)}/students`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      console.log('Enrolled students API response:', data)

      if (response.ok && data.success) {
        console.log('Setting enrolled students:', data.data.students)
        console.log('First student data structure:', data.data.students[0])
        setEnrolledStudents(data.data.students || [])
      } else {
        console.error("Failed to fetch enrolled students:", data.message)
        setEnrolledStudents([])
      }
    } catch (error) {
      console.error("Failed to fetch enrolled students data:", error)
      setEnrolledStudents([])
    } finally {
      setLoadingEnrolledStudents(false)
    }
  }

  useEffect(() => {
    const fetchUserAndTeacherData = async () => {
      console.log("Starting teacher dashboard data fetch...")
      setLoading(true)
      setError("")
      try {
        const token = localStorage.getItem("token")
        console.log("Token available:", !!token)
        if (!token) {
          setError("Not authenticated. Please log in.")
          setLoading(false)
          return
        }
        
        // First, try to get user data from localStorage if available
        const storedUser = localStorage.getItem("user")
        console.log("Stored user data:", storedUser ? "available" : "not available")
        if (storedUser) {
          try {
            const userData = JSON.parse(storedUser)
            setUser(userData)
            console.log("Set user from localStorage:", userData)
          } catch (e) {
            console.error("Error parsing stored user data:", e)
          }
        }
        
        // Fetch user data from API
        console.log("Fetching user data from API...")
        try {
          const userResponse = await fetch("http://localhost:5000/api/auth/me", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })
          const userData = await userResponse.json()
          console.log("User API response:", userData)
          
          if (userResponse.ok && userData.success) {
            setUser(userData.data)
            // Update stored user data
            localStorage.setItem("user", JSON.stringify(userData.data))
            console.log("Updated user data from API")
          } else {
            console.error("Failed to fetch user data:", userData.message)
            // Don't set error here, continue with stored user data if available
          }
        } catch (err) {
          console.error("Error fetching user data:", err)
          // Don't set error here, continue with stored user data if available
        }
        
        // Fetch teacher dashboard data
        console.log("Fetching teacher dashboard data...")
        try {
          const teacherResponse = await fetch("http://localhost:5000/api/teachers/dashboard", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })
          const teacherData = await teacherResponse.json()
          console.log("Teacher API response:", teacherData)
          
          if (teacherResponse.ok && teacherData.success) {
            setTeacherData(teacherData.data.teacher)
            console.log("Set teacher data successfully")
          } else {
            console.error("Failed to fetch teacher data:", teacherData.message)
            setError(teacherData.message || "Failed to fetch teacher dashboard data.")
          }
        } catch (err) {
          console.error("Error fetching teacher data:", err)
          setError("Network error. Please try again.")
        }

        // Fetch assignment data
        console.log("Fetching assignment data...")
        try {
          await fetchAssignmentData(token)
          console.log("Assignment data fetched successfully")
        } catch (error) {
          console.error("Error fetching assignment data:", error)
        }

        // Fetch available students
        console.log("Fetching available students...")
        try {
          await fetchAvailableStudents(token)
          console.log("Available students fetched successfully")
        } catch (error) {
          console.error("Error fetching available students:", error)
        }
      } catch (err) {
        console.error("General error in fetchUserAndTeacherData:", err)
        setError("Network error. Please try again.")
      } finally {
        console.log("Finished loading teacher dashboard")
        setLoading(false)
      }
    }
    fetchUserAndTeacherData()
  }, [])

  // Show subject selection modal if teacher has no subjects
  useEffect(() => {
    if (teacherData && (!teacherData.subjects || teacherData.subjects.length === 0)) {
      setShowSubjectSelectionModal(true)
    }
  }, [teacherData])

  // Initialize selected subjects with existing teacher subjects
  useEffect(() => {
    if (teacherData?.subjects) {
      const existingSubjectIds = teacherData.subjects.map((subject: any) => {
        // Find if it matches a predefined subject
        const predefinedSubject = availableSubjects.find(s => s.name === subject.name)
        return predefinedSubject ? predefinedSubject.id : subject.name
      })
      setSelectedSubjects(existingSubjectIds)
    }
  }, [teacherData, availableSubjects])

  // Close filter dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      if (!target.closest('.filter-dropdown')) {
        setShowFilterDropdown(false)
      }
    }

    if (showFilterDropdown) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showFilterDropdown])

  // Close assignment filter dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      if (!target.closest('.assignment-filter-dropdown')) {
        setShowAssignmentFilterDropdown(false)
      }
    }

    if (showAssignmentFilterDropdown) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showAssignmentFilterDropdown])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading teacher dashboard...</p>
        </div>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️</div>
          <p className="text-red-500 text-lg mb-2">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }
  
  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-300 mb-4">No user data found.</p>
          <button 
            onClick={() => window.location.href = '/login'} 
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
          >
            Go to Login
          </button>
        </div>
      </div>
    )
  }

  // Use real assignments from teacher data or empty array
  const recentAssignments = teacherData?.recentAssignments?.map((assignment: any, index: any) => ({
    id: assignment._id || index,
    title: assignment.title,
    course: assignment.subject,
    dueDate: new Date(assignment.dueDate).toLocaleDateString(),
    submitted: assignment.submittedCount || 0,
    total: assignment.totalStudents || 0,
    averageScore: assignment.averageScore || 0,
    status: assignment.status,
  })) || []

  // Use real student performance data or empty array
  const studentPerformance = teacherData?.studentPerformance || []

  // Use real course stats from teacher data or empty array
  const courseStats = teacherData?.subjects?.map((subject: any) => {
    const stats = teacherData?.subjectStats?.[subject.name] || {}
    return {
      name: subject.name,
      students: stats.assignments || 0,
      avgScore: stats.averageScore || 0,
      completion: stats.completedAssignments || 0,
      color: "blue" // Default color
    }
  }) || []

  const handleCreateAssignment = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        setError("Not authenticated. Please log in.")
        return
      }

      // Validation
      if (!newAssignment.assignToAll && newAssignment.selectedStudents.length === 0) {
        setError("Please select at least one student or assign to all students.")
        return
      }

      const response = await fetch("http://localhost:5000/api/teachers/assignments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: newAssignment.title,
          description: newAssignment.description,
          subject: newAssignment.subject,
          dueDate: newAssignment.dueDate,
          points: newAssignment.points,
          type: newAssignment.type,
          assignToAll: newAssignment.assignToAll,
          selectedStudents: newAssignment.selectedStudents,
        }),
      })

      const data = await response.json()
      
      if (response.ok && data.success) {
        console.log("Assignment created successfully:", data.data.assignment)
        setShowCreateAssignment(false)
        setNewAssignment({
          title: "",
          description: "",
          subject: "",
          dueDate: "",
          points: "",
          type: "homework",
          assignToAll: true,
          selectedStudents: []
        })
        // Refresh teacher data
        window.location.reload()
      } else {
        setError(data.message || "Failed to create assignment.")
      }
    } catch (err) {
      setError("Network error. Please try again.")
    }
  }

  const handleViewStudentProfile = (student: any) => {
    setSelectedStudent(student)
    setShowStudentProfileDialog(true)
  }

  // Subject selection functions
  const handleSubjectToggle = (subjectId: string) => {
    setSelectedSubjects(prev => 
      prev.includes(subjectId) 
        ? prev.filter(id => id !== subjectId)
        : [...prev, subjectId]
    )
  }

  const handleAddCustomSubject = () => {
    if (customSubject.trim() && !selectedSubjects.includes(customSubject.trim())) {
      setSelectedSubjects(prev => [...prev, customSubject.trim()])
      setCustomSubject("")
    }
  }

  const handleRemoveSubject = (subjectIdOrName: string) => {
    // Remove from selectedSubjects array
    setSelectedSubjects(prev => prev.filter(id => id !== subjectIdOrName))
    
    // Also remove from teacherData subjects if it's a current subject
    if (teacherData?.subjects) {
      const updatedSubjects = teacherData.subjects.filter((subject: any) => subject.name !== subjectIdOrName)
      // Update the teacherData state to reflect the removal
      setTeacherData((prev: any) => prev ? {
        ...prev,
        subjects: updatedSubjects
      } : prev)
    }
  }

  const handleRemoveCurrentSubject = async (subjectName: string) => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        setError("Not authenticated. Please log in.")
        return
      }

      // Remove from selectedSubjects array
      setSelectedSubjects(prev => prev.filter(id => id !== subjectName))
      
      // Update teacherData immediately for UI feedback
      if (teacherData?.subjects) {
        const updatedSubjects = teacherData.subjects.filter((subject: any) => subject.name !== subjectName)
        setTeacherData((prev: any) => prev ? {
          ...prev,
          subjects: updatedSubjects
        } : prev)
      }

      // Send update to backend
      const response = await fetch("http://localhost:5000/api/teachers/subjects", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subjects: teacherData?.subjects?.filter((subject: any) => subject.name !== subjectName).map((subject: any) => ({
            name: subject.name,
            isActive: subject.isActive
          })) || []
        }),
      })

      const data = await response.json()
      
      if (response.ok && data.success) {
        console.log("Subject removed successfully:", subjectName)
      } else {
        setError(data.message || "Failed to remove subject.")
        // Revert the UI change if backend update failed
        if (teacherData?.subjects) {
          setTeacherData((prev: any) => prev ? {
            ...prev,
            subjects: teacherData.subjects
          } : prev)
        }
      }
    } catch (err) {
      setError("Network error. Please try again.")
      // Revert the UI change if network error
      if (teacherData?.subjects) {
        setTeacherData((prev: any) => prev ? {
          ...prev,
          subjects: teacherData.subjects
        } : prev)
      }
    }
  }

  const handleSaveSubjects = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        setError("Not authenticated. Please log in.")
        return
      }

      const response = await fetch("http://localhost:5000/api/teachers/subjects", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subjects: selectedSubjects.map(subjectId => {
            const predefinedSubject = availableSubjects.find(s => s.id === subjectId)
            return {
              name: predefinedSubject ? predefinedSubject.name : subjectId,
              isActive: true
            }
          })
        }),
      })

      const data = await response.json()
      
      if (response.ok && data.success) {
        console.log("Subjects updated successfully:", data.data.subjects)
        setShowSubjectSelectionModal(false)
        // Refresh teacher data
        window.location.reload()
      } else {
        setError(data.message || "Failed to update subjects.")
      }
    } catch (err) {
      setError("Network error. Please try again.")
    }
  }

  const checkIfTeacherNeedsSubjectSetup = () => {
    return teacherData && (!teacherData.subjects || teacherData.subjects.length === 0)
  }

  // Handle subject selection
  const handleSubjectClick = async (subjectName: string) => {
    const newSelectedSubject = selectedSubject === subjectName ? null : subjectName
    setSelectedSubject(newSelectedSubject)
    
    // Fetch enrolled students for the selected subject
    if (newSelectedSubject) {
      const token = localStorage.getItem('token')
      if (token) {
        await fetchEnrolledStudents(token, newSelectedSubject)
      }
    } else {
      setEnrolledStudents([])
    }
  }

  // Get assignments for selected subject
  const getSubjectAssignments = () => {
    if (!selectedSubject) return []
    return assignments.filter((assignment: any) => assignment.subject === selectedSubject)
  }

  // Get students for selected subject (students who have assignments in this subject)
  const getSubjectStudents = () => {
    if (!selectedSubject) return availableStudents
    
    // Return the actual enrolled students for the selected subject
    return enrolledStudents
  }

  // Get unique students count for stats
  const getUniqueStudentsCount = (students: any[]) => {
    return new Set(students.map(student => student._id)).size
  }

  // Filter students based on search term and subject filter
  const getFilteredStudents = (students: any[]) => {
    let filtered = students

    // Filter by search term
    if (searchTerm.trim()) {
      filtered = filtered.filter(student => 
        student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filter by subject
    if (filterSubject !== "all") {
      filtered = filtered.filter(student => 
        student.enrolledSubject === filterSubject
      )
    }

    return filtered
  }

  // Get available subjects for filter dropdown
  const getAvailableSubjectsForFilter = () => {
    const subjects = new Set(availableStudents.map(student => student.enrolledSubject))
    return Array.from(subjects).sort()
  }

  // Filter assignments based on search term and subject filter
  const getFilteredAssignments = (assignments: any[]) => {
    let filtered = assignments

    // Filter by search term
    if (assignmentSearchTerm.trim()) {
      filtered = filtered.filter(assignment => 
        assignment.title?.toLowerCase().includes(assignmentSearchTerm.toLowerCase()) ||
        assignment.description?.toLowerCase().includes(assignmentSearchTerm.toLowerCase()) ||
        assignment.subject?.toLowerCase().includes(assignmentSearchTerm.toLowerCase())
      )
    }

    // Filter by subject
    if (assignmentFilterSubject !== "all") {
      filtered = filtered.filter(assignment => 
        assignment.subject === assignmentFilterSubject
      )
    }

    return filtered
  }

  // Get available subjects for assignment filter dropdown
  const getAvailableSubjectsForAssignmentFilter = () => {
    const subjects = new Set(assignments.map(assignment => assignment.subject))
    return Array.from(subjects).sort()
  }

  // Get stats from real teacher data or use defaults
  const stats = {
    totalStudents: getUniqueStudentsCount(availableStudents), // Count unique students
    activeAssignments: teacherData?.statistics?.activeAssignments || 0,
    completedAssignments: teacherData?.statistics?.completedAssignments || 0,
    averageScore: teacherData?.statistics?.averageScore || 0,
  }

  // Get performance data for selected subject
  const getSubjectPerformance = () => {
    if (!selectedSubject) return courseStats
    
    const subjectAssignments = getSubjectAssignments()
    const totalAssignments = subjectAssignments.length
    const activeAssignments = subjectAssignments.filter((a: any) => a.status === 'active').length
    const completedAssignments = subjectAssignments.filter((a: any) => a.status === 'completed').length
    const averageScore = subjectAssignments.length > 0 
      ? Math.round(subjectAssignments.reduce((sum: number, a: any) => sum + (a.averageScore || 0), 0) / subjectAssignments.length)
      : 0

    return [{
      name: selectedSubject,
      students: availableStudents.length, // For now, show all students
      avgScore: averageScore,
      completion: totalAssignments > 0 ? Math.round((completedAssignments / totalAssignments) * 100) : 0,
      totalAssignments,
      activeAssignments,
      completedAssignments
    }]
  }

  // Pricing management functions
  const handleOpenPricingModal = (subject: any) => {
    setSelectedSubjectForPricing(subject)
    setPricingData({
      price: subject.pricing?.price || 0,
      currency: subject.pricing?.currency || 'USD',
      isFree: subject.pricing?.isFree !== false,
      description: subject.pricing?.description || ''
    })
    setShowPricingModal(true)
  }

  const handleUpdatePricing = async () => {
    if (!selectedSubjectForPricing) return

    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setError('No authentication token found')
        return
      }

      const response = await fetch('http://localhost:5000/api/teachers/subjects/pricing', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          subjectName: selectedSubjectForPricing.name,
          pricing: {
            price: pricingData.price,
            currency: pricingData.currency,
            description: pricingData.description
          }
        })
      })

      const data = await response.json()

      if (response.ok && data.success) {
        // Update the teacher data with new pricing
        setTeacherData((prev: any) => ({
          ...prev,
          subjects: prev.subjects.map((subject: any) => 
            subject.name === selectedSubjectForPricing.name 
              ? { ...subject, pricing: data.data.subject.pricing }
              : subject
          )
        }))
        setShowPricingModal(false)
        setSelectedSubjectForPricing(null)
      } else {
        setError(data.message || 'Failed to update pricing')
      }
    } catch (error) {
      console.error('Error updating pricing:', error)
      setError('Failed to update pricing')
    }
  }


  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-pink-900/20">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 glass-card border-b border-white/10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center neon-glow">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold gradient-text">Shaping Career</h1>
          </Link>
          <div className="flex items-center space-x-4">
            {/* Profile Dialog Trigger */}
            <Dialog open={showProfileDialog} onOpenChange={setShowProfileDialog}>
              <DialogTrigger asChild>
                <div className="cursor-pointer" onClick={() => setShowProfileDialog(true)}>
                  <Avatar className="w-12 h-12 border-2 border-blue-500/30">
                    <AvatarImage src="/placeholder.svg?height=48&width=48" />
                    <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                      {user.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'T'}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </DialogTrigger>
              <DialogContent className="bg-gray-900 border-gray-700 max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-2xl gradient-text">Profile Details</DialogTitle>
                  <DialogDescription className="text-gray-300">Your account information</DialogDescription>
                </DialogHeader>
                <div className="flex flex-col items-center gap-4 py-4">
                  <Avatar className="w-20 h-20 border-2 border-blue-500/30">
                    <AvatarImage src="/placeholder.svg?height=80&width=80" />
                    <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-3xl">
                      {user.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'T'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-center">
                    <p className="text-xl font-bold text-white">{user.name}</p>
                    {user.email && <p className="text-gray-400">{user.email}</p>}
                    {/* Add more user fields as needed */}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            <div>
              <p className="font-medium text-white">{user.name}</p>
              <p className="text-sm text-gray-400">Teacher Dashboard</p>
            </div>
          </div>
        </div>
      </header>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-4xl font-bold gradient-text mb-2">Welcome back, {user.name?.split(' ')[0]}!</h2>
            <p className="text-xl text-gray-300">Manage your courses and empower the next generation</p>
          </div>
        </div>

      {/* Stats Overview */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card className="glass-card hover:bg-white/5 transition-all duration-300">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-white">{stats.totalStudents}</p>
                <p className="text-sm text-gray-400">Total Students</p>
              </div>
              <Users className="w-10 h-10 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card hover:bg-white/5 transition-all duration-300">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-white">{stats.activeAssignments}</p>
                <p className="text-sm text-gray-400">Active Assignments</p>
              </div>
              <BookOpen className="w-10 h-10 text-green-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card hover:bg-white/5 transition-all duration-300">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-white">{stats.completedAssignments}</p>
                <p className="text-sm text-gray-400">Completed</p>
              </div>
              <CheckCircle className="w-10 h-10 text-purple-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card hover:bg-white/5 transition-all duration-300">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-white">{stats.averageScore}%</p>
                <p className="text-sm text-gray-400">Average Score</p>
              </div>
              <BarChart3 className="w-10 h-10 text-orange-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Selected Courses Section */}
      <Card className="glass-card mb-8">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl gradient-text flex items-center">
              <BookOpen className="w-6 h-6 mr-2" />
              Your Teaching Subjects
            </CardTitle>
            <Button 
              onClick={() => setShowSubjectSelectionModal(true)}
              size="sm" 
              className="bg-gradient-to-r from-blue-600 to-purple-600"
            >
              <Plus className="w-4 h-4 mr-1" />
              Manage Subjects
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {teacherData?.subjects && teacherData.subjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teacherData.subjects.map((subject: any, index: number) => (
                <div 
                  key={index} 
                  className={`p-4 glass-card rounded-lg border transition-all duration-300 cursor-pointer ${
                    selectedSubject === subject.name
                      ? 'border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/20'
                      : 'border-blue-500/20 hover:bg-white/5 hover:border-blue-400'
                  }`}
                  onClick={() => handleSubjectClick(subject.name)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${
                        selectedSubject === subject.name
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500 shadow-lg'
                          : 'bg-gradient-to-r from-blue-500 to-purple-500'
                      }`}>
                        <BookOpen className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-white">{subject.name}</h4>
                        {selectedSubject === subject.name && (
                          <p className="text-sm text-blue-400">Selected</p>
                        )}
                      </div>
                    </div>
                    {selectedSubject === subject.name && (
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                    )}
                  </div>
                  
                  {/* Pricing Information */}
                  <div className="mb-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">Enrollment Price:</span>
                      <span className={`font-semibold ${
                        subject.pricing?.isFree ? 'text-green-400' : 'text-yellow-400'
                      }`}>
                        {subject.pricing?.isFree ? 'Free' : `${subject.pricing?.currency || 'USD'} ${subject.pricing?.price || 0}`}
                      </span>
                    </div>
                    {subject.pricing?.description && (
                      <p className="text-xs text-gray-500 mt-1">{subject.pricing.description}</p>
                    )}
                  </div>
                  
                  {/* Student Count */}
                  <div className="mb-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">Enrolled Students:</span>
                      <span className="font-semibold text-blue-400">
                        {subject.studentCount || 0} students
                      </span>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleSubjectClick(subject.name)
                      }}
                      className={`flex-1 ${
                        selectedSubject === subject.name
                          ? 'bg-gradient-to-r from-green-600 to-blue-600'
                          : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'
                      }`}
                    >
                      {selectedSubject === subject.name ? 'Selected' : 'View Details'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleOpenPricingModal(subject)
                      }}
                      className="border-gray-600 text-gray-300 hover:bg-gray-800"
                    >
                      Set Price
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <BookOpen className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No subjects selected yet</p>
              <p className="text-gray-500 text-sm mt-2">Set up your teaching subjects to start creating assignments</p>
              <Button 
                onClick={() => setShowSubjectSelectionModal(true)}
                className="mt-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Subject
              </Button>
            </div>
          )}
        </CardContent>
      </Card>



      <Tabs defaultValue="assignments" className="space-y-8">
        <TabsList className="grid w-full grid-cols-3 bg-gray-800/50 p-1">
          <TabsTrigger value="assignments" className="data-[state=active]:bg-blue-600">
            Assignments
          </TabsTrigger>
          <TabsTrigger value="students" className="data-[state=active]:bg-purple-600">
            Students
          </TabsTrigger>
          <TabsTrigger value="performance" className="data-[state=active]:bg-green-600">
            Performance
          </TabsTrigger>
        </TabsList>

        <TabsContent value="assignments" className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl gradient-text flex items-center">
                  <BookOpen className="w-6 h-6 mr-2" />
                  {selectedSubject ? `${selectedSubject} Assignments` : 'Assignment Management'}
                </CardTitle>
                <div className="flex items-center gap-3">
                  {selectedSubject && (
                    <Button 
                      onClick={() => setSelectedSubject(null)}
                      size="sm" 
                      variant="outline"
                      className="border-gray-600 text-gray-300 hover:bg-white/10"
                    >
                      Show All
                    </Button>
                  )}
                  <Button 
                    onClick={() => setShowCreateAssignment(true)}
                    size="sm" 
                    className="bg-gradient-to-r from-green-600 to-blue-600"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Create Assignment
                  </Button>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search assignments..."
                    value={assignmentSearchTerm}
                    onChange={(e) => setAssignmentSearchTerm(e.target.value)}
                    className="pl-10 bg-gray-800/50 border-gray-600 text-white"
                  />
                </div>
                <div className="relative assignment-filter-dropdown">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="border-gray-600 text-gray-300 bg-transparent"
                    onClick={() => setShowAssignmentFilterDropdown(!showAssignmentFilterDropdown)}
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    {assignmentFilterSubject === "all" ? "All Subjects" : assignmentFilterSubject}
                  </Button>
                  {showAssignmentFilterDropdown && (
                    <div className="absolute right-0 top-full mt-2 w-48 glass-card rounded-lg border border-gray-600 z-50">
                      <div className="p-2">
                        <div className="text-xs text-gray-400 mb-2 px-2">Filter by Subject</div>
                        <button
                          onClick={() => {
                            setAssignmentFilterSubject("all")
                            setShowAssignmentFilterDropdown(false)
                          }}
                          className={`w-full text-left px-3 py-2 rounded text-sm hover:bg-white/10 transition-colors ${
                            assignmentFilterSubject === "all" ? "bg-blue-500/20 text-blue-300" : "text-gray-300"
                          }`}
                        >
                          All Subjects
                        </button>
                        {getAvailableSubjectsForAssignmentFilter().map((subject) => (
                          <button
                            key={subject}
                            onClick={() => {
                              setAssignmentFilterSubject(subject)
                              setShowAssignmentFilterDropdown(false)
                            }}
                            className={`w-full text-left px-3 py-2 rounded text-sm hover:bg-white/10 transition-colors ${
                              assignmentFilterSubject === subject ? "bg-blue-500/20 text-blue-300" : "text-gray-300"
                            }`}
                          >
                            {subject}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loadingAssignments ? (
                <div className="text-center py-8">
                  <p className="text-gray-400">Loading assignments...</p>
                </div>
              ) : (() => {
                const displayAssignments = selectedSubject ? getSubjectAssignments() : assignments
                const filteredAssignments = getFilteredAssignments(displayAssignments)
                return filteredAssignments.length > 0 ? (
                  <div className="space-y-4">
                    {filteredAssignments.map((assignment: any, index: any) => (
                      <div key={index} className="p-4 glass-card rounded-lg hover:bg-white/5 transition-all duration-300">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-semibold text-white text-lg">{assignment.title}</h4>
                            <p className="text-sm text-gray-400">{assignment.subject}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" className="bg-gradient-to-r from-blue-600 to-purple-600">
                            <FileText className="w-4 h-4 mr-1" />
                            View Submissions
                          </Button>
                          <Button size="sm" variant="outline" className="border-gray-600 text-gray-300 bg-transparent">
                            Edit
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-400 text-lg">
                      {assignmentSearchTerm || assignmentFilterSubject !== "all" 
                        ? `No assignments found matching your filters` 
                        : selectedSubject 
                          ? `No assignments for ${selectedSubject} yet` 
                          : 'No assignments yet'
                      }
                    </p>
                    <p className="text-gray-500">
                      {assignmentSearchTerm || assignmentFilterSubject !== "all"
                        ? 'Try adjusting your search or filter criteria'
                        : selectedSubject 
                          ? 'Create assignments for this subject to get started' 
                          : 'Create your first assignment to get started'
                      }
                    </p>
                  </div>
                )
              })()}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students" className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl gradient-text flex items-center">
                  <Users className="w-6 h-6 mr-2" />
                  {selectedSubject ? `${selectedSubject} Students` : 'Student Performance Tracking'}
                </CardTitle>
                <div className="flex items-center gap-3">
                  {selectedSubject && (
                    <Button 
                      onClick={() => setSelectedSubject(null)}
                      size="sm" 
                      variant="outline"
                      className="border-gray-600 text-gray-300 hover:bg-white/10"
                    >
                      Show All
                    </Button>
                  )}
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search students..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-gray-800/50 border-gray-600 text-white"
                  />
                </div>
                <div className="relative filter-dropdown">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="border-gray-600 text-gray-300 bg-transparent"
                    onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    {filterSubject === "all" ? "All Subjects" : filterSubject}
                  </Button>
                  {showFilterDropdown && (
                    <div className="absolute right-0 top-full mt-2 w-48 glass-card rounded-lg border border-gray-600 z-50">
                      <div className="p-2">
                        <div className="text-xs text-gray-400 mb-2 px-2">Filter by Subject</div>
                        <button
                          onClick={() => {
                            setFilterSubject("all")
                            setShowFilterDropdown(false)
                          }}
                          className={`w-full text-left px-3 py-2 rounded text-sm hover:bg-white/10 transition-colors ${
                            filterSubject === "all" ? "bg-blue-500/20 text-blue-300" : "text-gray-300"
                          }`}
                        >
                          All Subjects
                        </button>
                        {getAvailableSubjectsForFilter().map((subject) => (
                          <button
                            key={subject}
                            onClick={() => {
                              setFilterSubject(subject)
                              setShowFilterDropdown(false)
                            }}
                            className={`w-full text-left px-3 py-2 rounded text-sm hover:bg-white/10 transition-colors ${
                              filterSubject === subject ? "bg-blue-500/20 text-blue-300" : "text-gray-300"
                            }`}
                          >
                            {subject}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {loadingStudents || loadingEnrolledStudents ? (
                  <div className="text-center py-8">
                    <p className="text-gray-400">Loading students...</p>
                  </div>
                ) : (() => {
                  const displayStudents = getSubjectStudents()
                  const filteredStudents = getFilteredStudents(displayStudents)
                  console.log('Display students:', displayStudents)
                  console.log('Filtered students:', filteredStudents)
                  return filteredStudents.length > 0 ? (
                    filteredStudents
                      .filter((student: any) => student && (student.name || student.email)) // Filter out invalid students
                      .map((student: any, index: any) => (
                      <div key={index} className="p-4 glass-card rounded-lg hover:bg-white/5 transition-all duration-300">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <Avatar className="w-12 h-12 border-2 border-blue-500/30">
                              <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                                {student.name
                                  ? student.name.split(" ").map((n: any) => n[0]).join("")
                                  : student.email ? student.email.charAt(0).toUpperCase() : "S"}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-white text-lg">{student.name || 'Unknown Student'}</p>
                              <p className="text-sm text-gray-400">{student.email || 'No email'}</p>
                              <div className="space-y-1">
                                <p className="text-xs text-blue-400">
                                  Enrolled in: {student.enrolledSubject}
                                </p>
                                <div className="space-y-1">
                                  <p className="text-xs text-green-400">Progress: {student.progress || 0}%</p>
                                  <p className="text-xs text-gray-500">Enrolled: {new Date(student.enrolledAt).toLocaleDateString()}</p>
                                  <p className="text-xs text-purple-400">Status: {student.status}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-400">
                              Student ID: {student.id}
                            </p>
                            {selectedSubject && (
                              <div className="space-y-1">
                                <Badge className={`text-xs ${
                                  student.status === 'enrolled' ? 'bg-blue-500/20 text-blue-300' :
                                  student.status === 'completed' ? 'bg-green-500/20 text-green-300' :
                                  'bg-gray-500/20 text-gray-300'
                                }`}>
                                  {student.status}
                                </Badge>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            className="bg-gradient-to-r from-purple-600 to-pink-600"
                            onClick={() => handleViewStudentProfile(student)}
                          >
                            <Target className="w-4 h-4 mr-1" />
                            View Profile
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-green-500/50 text-green-400 bg-transparent"
                          >
                            <BookOpen className="w-4 h-4 mr-1" />
                            View Assignments
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Users className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                      <p className="text-gray-400 text-lg">
                        {searchTerm || filterSubject !== "all" 
                          ? `No students found matching your filters` 
                          : selectedSubject 
                            ? `No students enrolled in ${selectedSubject}` 
                            : 'No enrolled students'
                        }
                      </p>
                      <p className="text-gray-500">
                        {searchTerm || filterSubject !== "all"
                          ? 'Try adjusting your search or filter criteria'
                          : selectedSubject 
                            ? 'Students will appear here when they enroll in this subject' 
                            : 'Students will appear here when they enroll in your courses'
                        }
                      </p>
                    </div>
                  )
                })()}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl gradient-text flex items-center">
                  <BarChart3 className="w-6 h-6 mr-2" />
                  {selectedSubject ? `${selectedSubject} Performance` : 'Course Performance Overview'}
                </CardTitle>
                <div className="flex items-center gap-3">
                  {selectedSubject && (
                    <Button 
                      onClick={() => setSelectedSubject(null)}
                      size="sm" 
                      variant="outline"
                      className="border-gray-600 text-gray-300 hover:bg-white/10"
                    >
                      Show All
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {(() => {
                  const displayPerformance = getSubjectPerformance()
                  return displayPerformance.length > 0 ? (
                    displayPerformance.map((course: any, index: any) => (
                      <div key={index} className="space-y-4 p-4 glass-card rounded-lg">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xl font-semibold text-white">{course.name}</h4>
                          <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                            {course.students} students
                          </Badge>
                        </div>
                        
                        {/* Additional metrics for selected subject */}
                        {selectedSubject && (
                          <div className="grid grid-cols-3 gap-4 mb-4">
                            <div className="text-center p-3 glass-card rounded-lg">
                              <div className="text-2xl font-bold text-white">{course.totalAssignments}</div>
                              <div className="text-sm text-gray-400">Total Assignments</div>
                            </div>
                            <div className="text-center p-3 glass-card rounded-lg">
                              <div className="text-2xl font-bold text-green-400">{course.activeAssignments}</div>
                              <div className="text-sm text-gray-400">Active</div>
                            </div>
                            <div className="text-center p-3 glass-card rounded-lg">
                              <div className="text-2xl font-bold text-blue-400">{course.completedAssignments}</div>
                              <div className="text-sm text-gray-400">Completed</div>
                            </div>
                          </div>
                        )}
                        
                        <div className="grid grid-cols-2 gap-6">
                          <div>
                            <div className="flex justify-between text-sm mb-2">
                              <span className="text-gray-400">Average Score</span>
                              <span className="text-white font-medium">{course.avgScore}%</span>
                            </div>
                            <Progress value={course.avgScore} className="h-3" />
                          </div>
                          <div>
                            <div className="flex justify-between text-sm mb-2">
                              <span className="text-gray-400">Completion Rate</span>
                              <span className="text-white font-medium">{course.completion}%</span>
                            </div>
                            <Progress value={course.completion} className="h-3" />
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" className="bg-gradient-to-r from-green-600 to-blue-600">
                            View Detailed Report
                          </Button>
                          <Button size="sm" variant="outline" className="border-gray-600 text-gray-300 bg-transparent">
                            Export Data
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <BarChart3 className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                      <p className="text-gray-400 text-lg">
                        {selectedSubject ? `No performance data for ${selectedSubject} yet` : 'No course statistics yet'}
                      </p>
                      <p className="text-gray-500">
                        {selectedSubject ? 'Performance data will appear here when you create assignments for this subject' : 'Course statistics will appear here when you create assignments'}
                      </p>
                    </div>
                  )
                })()}
              </div>
            </CardContent>
          </Card>
        </TabsContent>


      </Tabs>
    </div>

    {/* Student Profile Dialog */}
    <Dialog open={showStudentProfileDialog} onOpenChange={setShowStudentProfileDialog}>
      <DialogContent className="bg-gray-900 border-gray-700 max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl gradient-text flex items-center">
            <Users className="w-6 h-6 mr-2" />
            Student Profile
          </DialogTitle>
          <DialogDescription className="text-gray-300">
            Detailed information about the student
          </DialogDescription>
        </DialogHeader>
        
        {selectedStudent && (
          <div className="space-y-4">
            {/* Student Header */}
            <div className="flex items-center space-x-4 p-4 glass-card rounded-lg">
              <Avatar className="w-16 h-16 border-2 border-blue-500/30 flex-shrink-0">
                <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xl">
                  {selectedStudent.name.split(" ").map((n: string) => n[0]).join("")}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-bold text-white truncate">{selectedStudent.name}</h3>
                <p className="text-gray-400 text-sm truncate">{selectedStudent.email}</p>
                <p className="text-xs text-gray-500">ID: {selectedStudent._id}</p>
              </div>
            </div>

            {/* Student Details */}
            <div className="grid grid-cols-1 gap-4">
              <div className="p-4 glass-card rounded-lg">
                <h4 className="text-lg font-semibold text-white mb-3">Academic Information</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Attendance:</span>
                    <span className="text-white">{selectedStudent.attendance || 85}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Assignments Completed:</span>
                    <span className="text-white">{selectedStudent.completedAssignments || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Assignments Left:</span>
                    <span className="text-white">{selectedStudent.totalAssignments - selectedStudent.completedAssignments || 0}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2 pt-4">
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
                <BookOpen className="w-4 h-4 mr-2" />
                View Assignments
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>

    {/* Subject Selection Modal */}
    <Dialog open={showSubjectSelectionModal} onOpenChange={setShowSubjectSelectionModal}>
      <DialogContent className="bg-gray-900 border-gray-700 max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-3xl gradient-text flex items-center">
            <BookOpen className="w-8 h-8 mr-3" />
            Manage Your Teaching Subjects
          </DialogTitle>
          <DialogDescription className="text-gray-300 text-lg">
            Add or remove subjects you'll be teaching. You can select from our predefined list or add your own custom subjects.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Current Subjects (if any) */}
          {teacherData?.subjects && teacherData.subjects.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold text-white mb-4">Current Teaching Subjects</h3>
              <div className="space-y-3">
                {teacherData.subjects.map((subject: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-4 glass-card rounded-lg border border-blue-500/20">
                                         <div className="flex items-center space-x-3">
                       <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                         <BookOpen className="w-5 h-5 text-white" />
                       </div>
                       <div>
                         <h4 className="font-semibold text-white">{subject.name}</h4>
                       </div>
                     </div>
                     <div className="flex items-center space-x-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRemoveCurrentSubject(subject.name)}
                        className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Predefined Subjects */}
          <div>
            <h3 className="text-xl font-semibold text-white mb-4">Available Subjects</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableSubjects.map((subject) => (
                <div
                  key={subject.id}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                    selectedSubjects.includes(subject.id)
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                  }`}
                  onClick={() => handleSubjectToggle(subject.id)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-white">{subject.name}</h4>
                      <p className="text-sm text-gray-400">{subject.category}</p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 ${
                      selectedSubjects.includes(subject.id)
                        ? 'bg-blue-500 border-blue-500'
                        : 'border-gray-400'
                    }`}>
                      {selectedSubjects.includes(subject.id) && (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Custom Subject Addition */}
          <div>
            <h3 className="text-xl font-semibold text-white mb-4">Add Custom Subject</h3>
            <div className="flex gap-3">
              <Input
                placeholder="Enter custom subject name..."
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                className="flex-1 bg-gray-800/50 border-gray-600 text-white"
                onKeyPress={(e) => e.key === 'Enter' && handleAddCustomSubject()}
              />
              <Button
                onClick={handleAddCustomSubject}
                disabled={!customSubject.trim()}
                className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
              >
                Add
              </Button>
            </div>
          </div>

          {/* Selected Subjects */}
          {selectedSubjects.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold text-white mb-4">Selected Subjects ({selectedSubjects.length})</h3>
              <div className="space-y-2">
                {selectedSubjects.map((subjectId) => {
                  const predefinedSubject = availableSubjects.find(s => s.id === subjectId)
                  const subjectName = predefinedSubject ? predefinedSubject.name : subjectId
                  return (
                    <div key={subjectId} className="flex items-center justify-between p-3 glass-card rounded-lg">
                      <div className="flex items-center space-x-3">
                        <BookOpen className="w-5 h-5 text-blue-400" />
                        <span className="text-white font-medium">{subjectName}</span>
                        {!predefinedSubject && (
                          <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 text-xs">
                            Custom
                          </Badge>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRemoveSubject(subjectId)}
                        className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                      >
                        Remove
                      </Button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleSaveSubjects}
              disabled={selectedSubjects.length === 0}
              className="flex-1 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Save Subjects ({selectedSubjects.length})
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowSubjectSelectionModal(false)}
              className="border-gray-600 text-gray-300 hover:bg-white/10"
            >
              Cancel
            </Button>
          </div>

          {/* Help Text */}
          <div className="p-4 glass-card rounded-lg border border-blue-500/20">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-blue-400 text-sm">💡</span>
              </div>
              <div>
                <h4 className="font-semibold text-white mb-1">Managing Your Subjects</h4>
                <p className="text-sm text-gray-300">
                  You can add new subjects or remove existing ones. Removing a subject will prevent you from creating new assignments for that subject, but existing assignments will remain. 
                  You can always add subjects back later.
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    {/* Assignment Creation Modal */}
    <Dialog open={showCreateAssignment} onOpenChange={setShowCreateAssignment}>
      <DialogContent className="bg-gray-900 border-gray-700 max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl gradient-text">Create New Assignment</DialogTitle>
          <DialogDescription className="text-gray-300">
            Design a new assignment for your students
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-gray-300">
                Assignment Title
              </Label>
              <Input
                id="title"
                placeholder="e.g., React Hooks Project"
                value={newAssignment.title}
                onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
                className="bg-gray-800/50 border-gray-600 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject" className="text-gray-300">
                Subject
              </Label>
              <Select
                value={newAssignment.subject}
                onValueChange={(value) => setNewAssignment({ ...newAssignment, subject: value })}
              >
                <SelectTrigger className="bg-gray-800/50 border-gray-600 text-white">
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-600">
                  {teacherData?.subjects && teacherData.subjects.length > 0 ? (
                    teacherData.subjects.map((subject: any) => (
                      <SelectItem key={subject.name} value={subject.name} className="text-white">
                        {subject.name}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="" disabled className="text-gray-500">
                      No subjects available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="text-gray-300">
              Description
            </Label>
            <Textarea
              id="description"
              placeholder="Describe the assignment objectives and requirements..."
              value={newAssignment.description}
              onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
              className="bg-gray-800/50 border-gray-600 text-white min-h-24"
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type" className="text-gray-300">
                Type
              </Label>
              <Select
                value={newAssignment.type}
                onValueChange={(value) => setNewAssignment({ ...newAssignment, type: value })}
              >
                <SelectTrigger className="bg-gray-800/50 border-gray-600 text-white">
                  <SelectValue placeholder="Assignment type" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-600">
                  <SelectItem value="quiz" className="text-white">
                    Quiz
                  </SelectItem>
                  <SelectItem value="homework" className="text-white">
                    Homework
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate" className="text-gray-300">
                Due Date
              </Label>
              <Input
                id="dueDate"
                type="date"
                value={newAssignment.dueDate}
                onChange={(e) => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
                className="bg-gray-800/50 border-gray-600 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="points" className="text-gray-300">
                Points
              </Label>
              <Input
                id="points"
                type="number"
                placeholder="100"
                value={newAssignment.points}
                onChange={(e) => setNewAssignment({ ...newAssignment, points: e.target.value })}
                className="bg-gray-800/50 border-gray-600 text-white"
              />
            </div>
          </div>
          
          {/* Student Assignment Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="assignToAll"
                checked={newAssignment.assignToAll}
                onChange={(e) => setNewAssignment({ 
                  ...newAssignment, 
                  assignToAll: e.target.checked,
                  selectedStudents: e.target.checked ? [] : newAssignment.selectedStudents
                })}
                className="w-4 h-4 text-blue-600 bg-gray-800 border-gray-600 rounded focus:ring-blue-500"
              />
              <Label htmlFor="assignToAll" className="text-gray-300 cursor-pointer">
                Assign to all students
              </Label>
            </div>
            
            {!newAssignment.assignToAll && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-gray-300">Select specific students:</Label>
                  {newAssignment.selectedStudents.length > 0 && (
                    <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                      {newAssignment.selectedStudents.length} student{newAssignment.selectedStudents.length !== 1 ? 's' : ''} selected
                    </Badge>
                  )}
                </div>
                {loadingStudents ? (
                  <div className="text-center py-4">
                    <p className="text-gray-400">Loading enrolled students...</p>
                  </div>
                ) : availableStudents.length > 0 ? (
                  <div className="max-h-40 overflow-y-auto space-y-2 p-3 glass-card rounded-lg border border-gray-600">
                    {availableStudents.map((student: any) => (
                      <div key={student._id} className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          id={`student-${student._id}`}
                          checked={newAssignment.selectedStudents.includes(student._id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewAssignment({
                                ...newAssignment,
                                selectedStudents: [...newAssignment.selectedStudents, student._id]
                              })
                            } else {
                              setNewAssignment({
                                ...newAssignment,
                                selectedStudents: newAssignment.selectedStudents.filter(id => id !== student._id)
                              })
                            }
                          }}
                          className="w-4 h-4 text-blue-600 bg-gray-800 border-gray-600 rounded focus:ring-blue-500"
                        />
                        <Label htmlFor={`student-${student._id}`} className="text-gray-300 cursor-pointer flex-1">
                          <div>
                            <div>{student.name} ({student.email})</div>
                            <div className="text-xs text-gray-400">
                              Enrolled in: {student.enrolledSubject}
                            </div>
                          </div>
                        </Label>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-400">No enrolled students available</p>
                    <p className="text-xs text-gray-500 mt-1">Students will appear here once they enroll in your courses</p>
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="flex gap-3">
            <Button
              onClick={handleCreateAssignment}
              className="flex-1 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
            >
              <Send className="w-4 h-4 mr-2" />
              Create Assignment
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowCreateAssignment(false)}
              className="border-gray-600 text-gray-300"
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    {/* Pricing Modal */}
    <Dialog open={showPricingModal} onOpenChange={setShowPricingModal}>
      <DialogContent className="bg-gray-900 border-gray-700 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl gradient-text">Set Course Pricing</DialogTitle>
          <DialogDescription className="text-gray-300">
            Configure enrollment pricing for {selectedSubjectForPricing?.name}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          {/* Free/Paid Toggle */}
          <div className="space-y-2">
            <Label className="text-gray-300">Course Type</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={pricingData.isFree ? "default" : "outline"}
                onClick={() => setPricingData({ ...pricingData, isFree: true, price: 0 })}
                className={pricingData.isFree ? "bg-green-600 hover:bg-green-700" : "border-gray-600 text-gray-300"}
              >
                Free Course
              </Button>
              <Button
                type="button"
                variant={!pricingData.isFree ? "default" : "outline"}
                onClick={() => setPricingData({ ...pricingData, isFree: false })}
                className={!pricingData.isFree ? "bg-yellow-600 hover:bg-yellow-700" : "border-gray-600 text-gray-300"}
              >
                Paid Course
              </Button>
            </div>
          </div>

          {/* Price Input */}
          {!pricingData.isFree && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price" className="text-gray-300">Price</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={pricingData.price}
                  onChange={(e) => setPricingData({ ...pricingData, price: parseFloat(e.target.value) || 0 })}
                  className="bg-gray-800/50 border-gray-600 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency" className="text-gray-300">Currency</Label>
                <Select
                  value={pricingData.currency}
                  onValueChange={(value) => setPricingData({ ...pricingData, currency: value })}
                >
                  <SelectTrigger className="bg-gray-800/50 border-gray-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-600">
                    <SelectItem value="USD" className="text-white">USD ($)</SelectItem>
                    <SelectItem value="EUR" className="text-white">EUR (€)</SelectItem>
                    <SelectItem value="GBP" className="text-white">GBP (£)</SelectItem>
                    <SelectItem value="INR" className="text-white">INR (₹)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-gray-300">Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="Brief description of what students will learn..."
              value={pricingData.description}
              onChange={(e) => setPricingData({ ...pricingData, description: e.target.value })}
              className="bg-gray-800/50 border-gray-600 text-white min-h-20"
            />
          </div>

          {/* Preview */}
          <div className="p-4 glass-card rounded-lg border border-blue-500/20">
            <h4 className="font-semibold text-white mb-2">Preview</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Course:</span>
                <span className="text-white">{selectedSubjectForPricing?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Price:</span>
                <span className={pricingData.isFree ? "text-green-400 font-semibold" : "text-yellow-400 font-semibold"}>
                  {pricingData.isFree ? 'Free' : `${pricingData.currency} ${pricingData.price}`}
                </span>
              </div>
              {pricingData.description && (
                <div className="text-gray-300 text-xs mt-2">
                  {pricingData.description}
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleUpdatePricing}
              className="flex-1 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
            >
              Update Pricing
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowPricingModal(false)}
              className="border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
)
}
