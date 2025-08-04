"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, Brain, Target, Zap, Award, BookOpen, Briefcase, Users, ShoppingCart } from "lucide-react"

export default function TestResultsPage() {
  const [results, setResults] = useState<any>(null)
  const [animatedScores, setAnimatedScores] = useState<any>({})

  useEffect(() => {
    // Get results from localStorage
    const storedResults = localStorage.getItem("aiAssessmentResults")
    if (storedResults) {
      const parsedResults = JSON.parse(storedResults)
      setResults(parsedResults)

      // Animate scores
      setTimeout(() => {
        const scores: any = {}
        parsedResults.strengths.forEach((strength: any) => {
          scores[strength.area] = strength.score
        })
        parsedResults.weaknesses.forEach((weakness: any) => {
          scores[weakness.area] = weakness.score
        })
        setAnimatedScores(scores)
      }, 500)
    }
  }, [])

  const recommendedCourses = [
    {
      id: 1,
      title: "Advanced React Patterns",
      instructor: "John Doe",
      price: 199,
      originalPrice: 299,
      rating: 4.8,
      students: 1250,
      duration: "12 hours",
      level: "Advanced",
      thumbnail: "🚀",
      description: "Master advanced React patterns including hooks, context, and performance optimization.",
      relevance: 95,
      bestseller: true,
    },
    {
      id: 2,
      title: "Machine Learning Fundamentals",
      instructor: "Dr. Jane Smith",
      price: 249,
      originalPrice: 349,
      rating: 4.9,
      students: 890,
      duration: "16 hours",
      level: "Intermediate",
      thumbnail: "🤖",
      description: "Complete introduction to ML algorithms, data preprocessing, and model evaluation.",
      relevance: 92,
      popular: true,
    },
    {
      id: 4,
      title: "Data Science with Python",
      instructor: "Maria Garcia",
      price: 229,
      originalPrice: 329,
      rating: 4.8,
      students: 1100,
      duration: "20 hours",
      level: "Beginner",
      thumbnail: "📊",
      description: "Learn data analysis, visualization, and statistical modeling with Python.",
      relevance: 88,
    },
  ]

  if (!results) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-300">Loading your results...</p>
        </div>
      </div>
    )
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
            <h1 className="text-3xl font-bold gradient-text">CareerLaunch</h1>
          </Link>
          <nav className="flex items-center space-x-4">
            <Link href="/dashboard/student">
              <Button
                variant="outline"
                className="border-blue-500/50 text-blue-400 hover:bg-blue-500/10 bg-transparent"
              >
                Go to Dashboard
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <div className="relative z-10 container mx-auto px-4 py-8 max-w-6xl">
        {/* Results Header */}
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-gradient-to-r from-green-400 to-blue-500 rounded-full mx-auto mb-6 flex items-center justify-center neon-glow">
            <Brain className="w-12 h-12 text-white" />
          </div>
          <Badge className="bg-gradient-to-r from-green-500/20 to-blue-500/20 text-green-300 border-green-500/30 mb-4 text-lg px-4 py-2">
            <Target className="w-5 h-5 mr-2" />
            AI Analysis Complete
          </Badge>
          <h1 className="text-6xl font-bold mb-4 gradient-text">Your Career Profile</h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Instant AI-powered analysis of your cognitive patterns and career potential
          </p>
        </div>

        {/* Primary Match */}
        <Card className="mb-12 glass-card border-2 border-blue-500/30 neon-glow">
          <CardHeader className="text-center pb-6">
            <Badge className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 border-blue-500/30 mb-4 text-lg px-4 py-2 mx-auto w-fit">
              Recommended Career Path
            </Badge>
            <CardTitle className="text-4xl gradient-text mb-2">{results.recommendedCareer}</CardTitle>
            <CardDescription className="text-xl text-gray-300">
              Your optimal career match based on AI analysis
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <div className="text-3xl mb-6 text-green-400">{results.careerMatch}% Match</div>
            <Progress value={results.careerMatch} className="h-4 bg-gray-800 mb-6" />
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              Your cognitive profile shows exceptional alignment with {results.recommendedCareer} roles, combining
              strong analytical thinking with innovative problem-solving abilities.
            </p>
          </CardContent>
        </Card>

        {/* Strengths and Weaknesses */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <Card className="glass-card border border-green-500/20">
            <CardHeader>
              <CardTitle className="text-2xl text-green-400 flex items-center">
                <Zap className="w-6 h-6 mr-2" />
                Your Strengths
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {results.strengths.map((strength: any, index: number) => (
                  <div key={index} className="p-4 glass-card rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-white">{strength.area}</h4>
                      <Badge className="bg-green-500/20 text-green-300 border-green-500/30">{strength.score}%</Badge>
                    </div>
                    <Progress value={animatedScores[strength.area] || 0} className="h-3 mb-2" />
                    <p className="text-sm text-gray-300">{strength.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border border-orange-500/20">
            <CardHeader>
              <CardTitle className="text-2xl text-orange-400 flex items-center">
                <Target className="w-6 h-6 mr-2" />
                Areas for Improvement
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {results.weaknesses.map((weakness: any, index: number) => (
                  <div key={index} className="p-4 glass-card rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-white">{weakness.area}</h4>
                      <Badge className="bg-orange-500/20 text-orange-300 border-orange-500/30">{weakness.score}%</Badge>
                    </div>
                    <Progress value={animatedScores[weakness.area] || 0} className="h-3 mb-2" />
                    <p className="text-sm text-gray-300 mb-2">{weakness.description}</p>
                    <div className="p-2 bg-blue-500/10 rounded border border-blue-500/20">
                      <p className="text-xs text-blue-300">💡 {weakness.improvement}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recommended Courses */}
        <Card className="glass-card mb-12">
          <CardHeader>
            <CardTitle className="text-3xl gradient-text flex items-center">
              <BookOpen className="w-8 h-8 mr-3" />
              Courses You Can Purchase
            </CardTitle>
            <CardDescription className="text-lg text-gray-300">
              Personalized learning paths based on your assessment results
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              {recommendedCourses.map((course, index) => (
                <Card key={index} className="glass-card-hover group relative overflow-hidden">
                  {course.bestseller && (
                    <Badge className="absolute top-4 left-4 bg-orange-500 text-white z-10">Bestseller</Badge>
                  )}
                  {course.popular && (
                    <Badge className="absolute top-4 left-4 bg-purple-500 text-white z-10">Popular</Badge>
                  )}

                  <div className="absolute top-4 right-4 z-10">
                    <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                      {course.relevance}% Match
                    </Badge>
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

                      <div className="text-xs text-gray-400">
                        <div>⏱️ {course.duration}</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-2xl font-bold text-white">${course.price}</span>
                          <span className="text-lg text-gray-400 line-through">${course.originalPrice}</span>
                        </div>
                        <div className="text-xs text-green-400">Save ${course.originalPrice - course.price}</div>
                      </div>
                    </div>

                    <Button className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700">
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Purchase Course
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Next Steps */}
        <div className="grid md:grid-cols-3 gap-8">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-2xl gradient-text flex items-center">
                <Users className="w-6 h-6 mr-2" />
                Connect with Mentors
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-300">Get personalized guidance from industry experts in your field.</p>
              <Link href="/dashboard/student?tab=mentors">
                <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                  Find Mentors
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-2xl gradient-text flex items-center">
                <Briefcase className="w-6 h-6 mr-2" />
                Explore Opportunities
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-300">Find jobs and internships that match your profile.</p>
              <div className="space-y-2">
                <Link href="/jobs" className="block">
                  <Button className="w-full bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700">
                    Browse Jobs
                  </Button>
                </Link>
                <Link href="/internships" className="block">
                  <Button
                    variant="outline"
                    className="w-full border-gray-600 text-gray-300 hover:bg-white/10 bg-transparent"
                  >
                    Find Internships
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-2xl gradient-text flex items-center">
                <Award className="w-6 h-6 mr-2" />
                Track Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-300">Monitor your learning journey and career development.</p>
              <Link href="/dashboard/student">
                <Button className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700">
                  Go to Dashboard
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
