"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"

import { useState, useEffect } from "react"
import { CheckCircle, XCircle, Users } from "lucide-react"

export default function ApplicantsPage() {
  const [fitFilter, setFitFilter] = useState<'all' | 'fit' | 'unfit'>('all')
  const [applicants, setApplicants] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchApplicants = async () => {
      setLoading(true)
      setError("")
      try {
        const token = localStorage.getItem("token")
        const res = await fetch("http://localhost:5000/api/employers/applications", {
          headers: { Authorization: `Bearer ${token}` }
        })
        const data = await res.json()
        if (res.ok && data.success) {
          setApplicants(data.data.applications)
        } else {
          setError(data.message || "Failed to fetch applicants.")
        }
      } catch (err) {
        setError("Network error. Please try again.")
      } finally {
        setLoading(false)
      }
    }
    fetchApplicants()
  }, [])

  const filteredApplicants = fitFilter === 'all' ? applicants : applicants.filter(a => a.fitStatus === fitFilter)

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h1 className="text-3xl font-bold mb-6 flex items-center gap-2"><Users className="w-7 h-7 text-blue-400" /> Applicants</h1>
      <Link href="/dashboard/employer" className="text-blue-400 hover:underline mb-4 inline-block">← Back to Dashboard</Link>
      <div className="mb-8">
        <div className="glass-card border border-blue-700/30 rounded-xl p-4 flex flex-wrap gap-4 items-center shadow-lg">
          <span className="font-semibold text-lg text-white mr-2">Filter by Fit Status:</span>
          <div className="flex rounded-lg bg-gray-800/60 border border-gray-700 overflow-hidden">
            <button
              onClick={() => setFitFilter('all')}
              aria-pressed={fitFilter === 'all'}
              className={`flex items-center gap-2 px-5 py-2 font-medium transition-all focus:outline-none ${
                fitFilter === 'all'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-transparent text-gray-300 hover:bg-blue-900/40'
              }`}
              title="Show all applicants"
            >
              <Users className="w-4 h-4" />
              All
            </button>
            <button
              onClick={() => setFitFilter('fit')}
              aria-pressed={fitFilter === 'fit'}
              className={`flex items-center gap-2 px-5 py-2 font-medium transition-all focus:outline-none ${
                fitFilter === 'fit'
                  ? 'bg-green-600 text-white shadow-md'
                  : 'bg-transparent text-gray-300 hover:bg-green-900/40'
              }`}
              title="Show only fit applicants"
            >
              <CheckCircle className="w-4 h-4" />
              Fit
            </button>
            <button
              onClick={() => setFitFilter('unfit')}
              aria-pressed={fitFilter === 'unfit'}
              className={`flex items-center gap-2 px-5 py-2 font-medium transition-all focus:outline-none ${
                fitFilter === 'unfit'
                  ? 'bg-red-600 text-white shadow-md'
                  : 'bg-transparent text-gray-300 hover:bg-red-900/40'
              }`}
              title="Show only unfit applicants"
            >
              <XCircle className="w-4 h-4" />
              Unfit
            </button>
          </div>
        </div>
      </div>
      {loading ? (
        <div className="text-center text-gray-400 py-12 text-lg">Loading applicants...</div>
      ) : error ? (
        <div className="text-center text-red-400 py-12 text-lg">{error}</div>
      ) : (
        <div className="space-y-6">
          {filteredApplicants.map((applicant, idx) => (
            <div key={idx} className="glass-card border border-blue-700/30 rounded-2xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 hover:shadow-2xl hover:border-blue-400/60 transition-all duration-200 bg-gradient-to-br from-blue-900/30 via-black/60 to-purple-900/20">
              <div className="flex flex-col gap-1 min-w-[220px]">
                <span className="font-semibold text-white text-lg">{applicant.applicant?.name || 'N/A'}</span>
                <span className="ml-0 text-gray-400 text-sm">{applicant.applicant?.email || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="px-2 py-1 rounded bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-500/30">{applicant.job?.title || 'Job'}</span>
                <span className="text-xs text-gray-400">{new Date(applicant.appliedAt).toLocaleDateString()}</span>
                <span className="px-2 py-1 rounded bg-green-500/20 text-green-300 text-xs font-semibold border border-green-500/30">{(applicant.experience?.years || 0) + ((applicant.experience?.months || 0) / 12)} yrs</span>
                {Array.isArray(applicant.skills) && applicant.skills.map((skill: string) => (
                  <span key={skill} className="px-2 py-1 rounded bg-purple-500/20 text-purple-300 text-xs font-semibold border border-purple-500/30 ml-1">{skill}</span>
                ))}
                {applicant.expectedSalary?.amount && (
                  <span className="px-2 py-1 rounded bg-yellow-500/20 text-yellow-300 text-xs font-semibold border border-yellow-500/30">${applicant.expectedSalary.amount.toLocaleString()}</span>
                )}
                <span className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold ml-1 border shadow-sm ${applicant.fitStatus === 'fit' ? 'bg-green-500/20 text-green-300 border-green-500/30' : 'bg-red-500/20 text-red-300 border-red-500/30'}`}>{applicant.fitStatus === 'fit' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />} {applicant.fitStatus === 'fit' ? 'Fit' : 'Unfit'}</span>
              </div>
            </div>
          ))}
          {filteredApplicants.length === 0 && (
            <div className="text-center text-gray-400 py-12 text-lg">No applicants found for this filter.</div>
          )}
        </div>
      )}
    </div>
  )
} 