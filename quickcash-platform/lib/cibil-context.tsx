"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import type { CibilScoreHistory, CibilFactor, CibilAlert, EmailReport, CibilInsight } from "./types"

interface CibilContextType {
  scoreHistory: CibilScoreHistory[]
  alerts: CibilAlert[]
  emailReports: EmailReport[]
  insights: CibilInsight[]
  currentScore: number | null
  scoreChange: number | null
  addScoreEntry: (score: number, factors: CibilFactor[]) => Promise<void>
  sendMonthlyReport: (email: string) => Promise<void>
  markAlertAsRead: (alertId: string) => void
  getScoreTrend: () => "improving" | "declining" | "stable"
  loading: boolean
}

const CibilContext = createContext<CibilContextType | undefined>(undefined)

// Mock CIBIL factors data
const mockFactors: CibilFactor[] = [
  {
    id: "1",
    category: "payment_history",
    impact: "positive",
    description: "All payments made on time in the last 6 months",
    weight: 9,
  },
  {
    id: "2",
    category: "credit_utilization",
    impact: "negative",
    description: "Credit utilization is 65% - recommended to keep below 30%",
    weight: 7,
  },
  {
    id: "3",
    category: "credit_length",
    impact: "positive",
    description: "Average account age is 4.2 years",
    weight: 6,
  },
  {
    id: "4",
    category: "credit_mix",
    impact: "neutral",
    description: "Good mix of credit cards and loans",
    weight: 5,
  },
  {
    id: "5",
    category: "new_credit",
    impact: "negative",
    description: "3 new credit inquiries in the last 3 months",
    weight: 4,
  },
]

// Mock insights data
const mockInsights: CibilInsight[] = [
  {
    id: "1",
    category: "Credit Utilization",
    title: "Reduce Credit Card Usage",
    description:
      "Your credit utilization is at 65%. Reducing it to below 30% could improve your score by 20-50 points.",
    actionable: true,
    priority: "high",
    estimatedImpact: "+20-50 points",
  },
  {
    id: "2",
    category: "Payment History",
    title: "Maintain Perfect Payment Record",
    description:
      "You have maintained 100% on-time payments for 6 months. Continue this to see steady score improvement.",
    actionable: true,
    priority: "medium",
    estimatedImpact: "+10-20 points",
  },
  {
    id: "3",
    category: "Credit Inquiries",
    title: "Limit New Credit Applications",
    description: "You have 3 recent credit inquiries. Avoid new applications for the next 6 months.",
    actionable: true,
    priority: "medium",
    estimatedImpact: "+5-15 points",
  },
  {
    id: "4",
    category: "Account Age",
    title: "Keep Old Accounts Open",
    description: "Your oldest account is 7 years old. Keeping old accounts open helps maintain good credit length.",
    actionable: true,
    priority: "low",
    estimatedImpact: "+5-10 points",
  },
]

export function CibilProvider({ children }: { children: React.ReactNode }) {
  const [scoreHistory, setScoreHistory] = useState<CibilScoreHistory[]>([])
  const [alerts, setAlerts] = useState<CibilAlert[]>([])
  const [emailReports, setEmailReports] = useState<EmailReport[]>([])
  const [insights] = useState<CibilInsight[]>(mockInsights)
  const [loading, setLoading] = useState(false)

  // Load data from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem("quickcash_cibil_history")
    const savedAlerts = localStorage.getItem("quickcash_cibil_alerts")
    const savedReports = localStorage.getItem("quickcash_email_reports")

    if (savedHistory) {
      setScoreHistory(JSON.parse(savedHistory))
    } else {
      // Initialize with mock data
      const mockHistory: CibilScoreHistory[] = [
        {
          id: "1",
          userId: "current-user",
          score: 720,
          date: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // 3 months ago
          factors: mockFactors,
          reportSource: "auto_fetch",
        },
        {
          id: "2",
          userId: "current-user",
          score: 735,
          date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), // 2 months ago
          factors: mockFactors,
          reportSource: "auto_fetch",
        },
        {
          id: "3",
          userId: "current-user",
          score: 742,
          date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 1 month ago
          factors: mockFactors,
          reportSource: "auto_fetch",
        },
        {
          id: "4",
          userId: "current-user",
          score: 758,
          date: new Date(), // Current
          factors: mockFactors,
          reportSource: "auto_fetch",
        },
      ]
      setScoreHistory(mockHistory)
    }

    if (savedAlerts) {
      setAlerts(JSON.parse(savedAlerts))
    }

    if (savedReports) {
      setEmailReports(JSON.parse(savedReports))
    }
  }, [])

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem("quickcash_cibil_history", JSON.stringify(scoreHistory))
  }, [scoreHistory])

  useEffect(() => {
    localStorage.setItem("quickcash_cibil_alerts", JSON.stringify(alerts))
  }, [alerts])

  useEffect(() => {
    localStorage.setItem("quickcash_email_reports", JSON.stringify(emailReports))
  }, [emailReports])

  const currentScore = scoreHistory.length > 0 ? scoreHistory[scoreHistory.length - 1].score : null
  const scoreChange =
    scoreHistory.length > 1
      ? scoreHistory[scoreHistory.length - 1].score - scoreHistory[scoreHistory.length - 2].score
      : null

  const addScoreEntry = async (score: number, factors: CibilFactor[]) => {
    setLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const newEntry: CibilScoreHistory = {
      id: Date.now().toString(),
      userId: "current-user",
      score,
      date: new Date(),
      factors,
      reportSource: "manual",
    }

    setScoreHistory((prev) => [...prev, newEntry])

    // Create alert for score change
    if (scoreHistory.length > 0) {
      const lastScore = scoreHistory[scoreHistory.length - 1].score
      const change = score - lastScore

      if (Math.abs(change) >= 10) {
        const alert: CibilAlert = {
          id: Date.now().toString(),
          userId: "current-user",
          type: change > 0 ? "score_increase" : "score_decrease",
          message: `Your CIBIL score ${change > 0 ? "increased" : "decreased"} by ${Math.abs(change)} points`,
          scoreChange: change,
          previousScore: lastScore,
          currentScore: score,
          createdAt: new Date(),
          isRead: false,
        }

        setAlerts((prev) => [alert, ...prev])
      }
    }

    setLoading(false)
  }

  const sendMonthlyReport = async (email: string) => {
    setLoading(true)

    // Simulate email sending
    await new Promise((resolve) => setTimeout(resolve, 2000))

    const report: EmailReport = {
      id: Date.now().toString(),
      userId: "current-user",
      reportType: "monthly_cibil",
      emailAddress: email,
      sentAt: new Date(),
      status: "sent",
      content: {
        subject: "Your Monthly CIBIL Score Report",
        summary: `Your current CIBIL score is ${currentScore}. ${scoreChange ? (scoreChange > 0 ? `Up ${scoreChange} points` : `Down ${Math.abs(scoreChange)} points`) : "No change"} from last month.`,
        scoreData: { currentScore, scoreChange, trend: getScoreTrend() },
        recommendations: insights.filter((i) => i.priority === "high").map((i) => i.title),
      },
    }

    setEmailReports((prev) => [report, ...prev])

    // Create alert for sent report
    const alert: CibilAlert = {
      id: (Date.now() + 1).toString(),
      userId: "current-user",
      type: "monthly_report",
      message: `Monthly CIBIL report sent to ${email}`,
      createdAt: new Date(),
      isRead: false,
    }

    setAlerts((prev) => [alert, ...prev])
    setLoading(false)
  }

  const markAlertAsRead = (alertId: string) => {
    setAlerts((prev) => prev.map((alert) => (alert.id === alertId ? { ...alert, isRead: true } : alert)))
  }

  const getScoreTrend = (): "improving" | "declining" | "stable" => {
    if (scoreHistory.length < 2) return "stable"

    const recent = scoreHistory.slice(-3)
    const changes = recent.slice(1).map((entry, index) => entry.score - recent[index].score)
    const avgChange = changes.reduce((sum, change) => sum + change, 0) / changes.length

    if (avgChange > 5) return "improving"
    if (avgChange < -5) return "declining"
    return "stable"
  }

  return (
    <CibilContext.Provider
      value={{
        scoreHistory,
        alerts,
        emailReports,
        insights,
        currentScore,
        scoreChange,
        addScoreEntry,
        sendMonthlyReport,
        markAlertAsRead,
        getScoreTrend,
        loading,
      }}
    >
      {children}
    </CibilContext.Provider>
  )
}

export function useCibil() {
  const context = useContext(CibilContext)
  if (context === undefined) {
    throw new Error("useCibil must be used within a CibilProvider")
  }
  return context
}
