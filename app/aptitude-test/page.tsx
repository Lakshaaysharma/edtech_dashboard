"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, Clock, Users, Zap } from "lucide-react"

export default function AptitudeTestPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<string[]>([])
  const [selectedAnswer, setSelectedAnswer] = useState("")
  const [timeLeft, setTimeLeft] = useState(600) // 10 minutes
  const router = useRouter()

  const questions = [
    {
      question: "When faced with a complex problem, what's your first instinct?",
      options: [
        "Break it down into smaller, manageable parts",
        "Visualize the problem and sketch out solutions",
        "Discuss it with others to get different perspectives",
        "Research similar problems and their solutions",
      ],
      category: "Problem Solving",
    },
    {
      question: "In a team project, which role energizes you the most?",
      options: [
        "The technical architect who designs the system",
        "The creative director who shapes the vision",
        "The team leader who coordinates everyone",
        "The analyst who ensures data-driven decisions",
      ],
      category: "Leadership",
    },
    {
      question: "What type of work environment makes you most productive?",
      options: [
        "Quiet, focused spaces with minimal distractions",
        "Dynamic, creative spaces with inspiring visuals",
        "Collaborative spaces with constant interaction",
        "Organized spaces with access to resources and data",
      ],
      category: "Work Style",
    },
    {
      question: "When learning a new skill, you prefer to:",
      options: [
        "Follow structured tutorials and documentation",
        "Experiment and learn through trial and error",
        "Learn from mentors and peer discussions",
        "Study theory first, then apply practically",
      ],
      category: "Learning Style",
    },
    {
      question: "What motivates you most in your career?",
      options: [
        "Building innovative solutions that solve real problems",
        "Creating beautiful, user-friendly experiences",
        "Leading teams and driving organizational change",
        "Discovering insights that inform strategic decisions",
      ],
      category: "Motivation",
    },
    {
      question: "How do you handle tight deadlines?",
      options: [
        "Create a systematic plan and execute methodically",
        "Focus on the most impactful elements first",
        "Rally the team and delegate effectively",
        "Analyze what's truly essential and prioritize",
      ],
      category: "Stress Management",
    },
    {
      question: "What excites you most about technology?",
      options: [
        "The logical elegance of well-written code",
        "The potential to create engaging user experiences",
        "The ability to connect and empower people",
        "The insights that can be extracted from data",
      ],
      category: "Technology Interest",
    },
    {
      question: "In your ideal job, you would spend most time:",
      options: [
        "Coding, debugging, and optimizing systems",
        "Designing interfaces and user experiences",
        "Managing projects and coordinating teams",
        "Analyzing data and generating insights",
      ],
      category: "Daily Activities",
    },
  ]

  const handleNext = () => {
    if (selectedAnswer) {
      const newAnswers = [...answers]
      newAnswers[currentQuestion] = selectedAnswer
      setAnswers(newAnswers)
      setSelectedAnswer("")

      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1)
      } else {
        // Generate results and redirect immediately
        generateAndStoreResults(newAnswers)
        router.push("/test-results")
      }
    }
  }

  const generateAndStoreResults = (finalAnswers: string[]) => {
    // Simulate AI analysis based on answers
    const results = {
      overallScore: Math.floor(Math.random() * 20) + 80, // 80-100
      strengths: [
        {
          area: "Logical Reasoning",
          score: Math.floor(Math.random() * 20) + 80,
          description: "Exceptional problem-solving abilities",
        },
        {
          area: "Analytical Thinking",
          score: Math.floor(Math.random() * 20) + 75,
          description: "Strong data interpretation skills",
        },
        {
          area: "Technical Aptitude",
          score: Math.floor(Math.random() * 20) + 70,
          description: "Quick to learn new technologies",
        },
        {
          area: "Creative Problem Solving",
          score: Math.floor(Math.random() * 20) + 65,
          description: "Innovative approach to challenges",
        },
      ],
      weaknesses: [
        {
          area: "Public Speaking",
          score: Math.floor(Math.random() * 20) + 50,
          description: "Needs improvement in presentation skills",
          improvement: "Practice with Toastmasters or join speaking clubs",
        },
        {
          area: "Team Leadership",
          score: Math.floor(Math.random() * 20) + 55,
          description: "Developing leadership capabilities",
          improvement: "Take on small team projects to build experience",
        },
        {
          area: "Time Management",
          score: Math.floor(Math.random() * 20) + 60,
          description: "Room for better organization",
          improvement: "Use productivity tools and time-blocking techniques",
        },
      ],
      recommendedCareer: "AI/ML Engineer",
      careerMatch: Math.floor(Math.random() * 10) + 90,
      recommendedCourses: [
        { id: 1, title: "Advanced React Patterns", relevance: 95 },
        { id: 2, title: "Machine Learning Fundamentals", relevance: 92 },
        { id: 4, title: "Data Science with Python", relevance: 88 },
      ],
    }

    // Store results in localStorage for immediate access
    localStorage.setItem("aiAssessmentResults", JSON.stringify(results))
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
      setSelectedAnswer(answers[currentQuestion - 1] || "")
    }
  }

  const progress = ((currentQuestion + 1) / questions.length) * 100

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
            <h1 className="text-3xl font-bold gradient-text">CareerLaunch</h1>
          </Link>
          <div className="flex items-center space-x-6 text-sm text-gray-300">
            <div className="flex items-center glass-card px-3 py-2 rounded-lg">
              <Clock className="w-4 h-4 mr-2 text-blue-400" />
              {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
            </div>
            <div className="flex items-center glass-card px-3 py-2 rounded-lg">
              <Users className="w-4 h-4 mr-2 text-purple-400" />
              50,000+ completed
            </div>
          </div>
        </div>
      </header>

      <div className="relative z-10 container mx-auto px-4 py-8 max-w-4xl">
        {/* Progress */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-4">
            <div>
              <span className="text-2xl font-bold gradient-text">
                Question {currentQuestion + 1} of {questions.length}
              </span>
              <Badge className="ml-3 bg-blue-500/20 text-blue-300 border-blue-500/30">
                {questions[currentQuestion].category}
              </Badge>
            </div>
            <span className="text-lg font-medium text-gray-300">{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="h-3 bg-gray-800" />
        </div>

        {/* Question Card */}
        <Card className="glass-card shadow-2xl mb-8">
          <CardHeader className="pb-6">
            <CardTitle className="text-3xl text-white leading-relaxed">{questions[currentQuestion].question}</CardTitle>
            <CardDescription className="text-lg text-gray-300">
              Choose the option that best describes your natural preference
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup value={selectedAnswer} onValueChange={setSelectedAnswer} className="space-y-4">
              {questions[currentQuestion].options.map((option, index) => (
                <div
                  key={index}
                  className="flex items-start space-x-4 p-4 rounded-xl hover:bg-white/5 cursor-pointer transition-all duration-300 border border-transparent hover:border-white/10"
                >
                  <RadioGroupItem value={option} id={`option-${index}`} className="mt-1" />
                  <Label
                    htmlFor={`option-${index}`}
                    className="flex-1 cursor-pointer text-lg text-gray-200 leading-relaxed"
                  >
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="border-gray-600 text-gray-300 hover:bg-white/10 px-8 py-3 bg-transparent"
          >
            Previous
          </Button>
          <div className="flex space-x-2">
            {questions.map((_, index) => (
              <div
                key={index}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index < currentQuestion
                    ? "bg-green-500"
                    : index === currentQuestion
                      ? "bg-blue-500 neon-glow"
                      : "bg-gray-700"
                }`}
              />
            ))}
          </div>
          <Button
            onClick={handleNext}
            disabled={!selectedAnswer}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 neon-glow px-8 py-3 text-lg"
          >
            {currentQuestion === questions.length - 1 ? (
              <>
                <Zap className="w-5 h-5 mr-2" />
                View Results
              </>
            ) : (
              "Next Question"
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
