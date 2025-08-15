"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import type { PiggybankAccount, SavingsGoal, SavingsTransaction, AutoSaveRule, SavingsInsight } from "./types"

interface PiggybankContextType {
  accounts: PiggybankAccount[]
  goals: SavingsGoal[]
  transactions: SavingsTransaction[]
  autoSaveRules: AutoSaveRule[]
  insights: SavingsInsight[]
  createPiggybank: (name: string) => Promise<void>
  createGoal: (goal: Omit<SavingsGoal, "id" | "createdAt" | "currentAmount">) => Promise<void>
  deposit: (piggybankId: string, amount: number, description: string, goalId?: string) => Promise<void>
  withdraw: (
    piggybankId: string,
    amount: number,
    description: string,
    purpose?: "loan_payment" | "emi_payment",
  ) => Promise<void>
  createAutoSaveRule: (rule: Omit<AutoSaveRule, "id" | "createdAt">) => Promise<void>
  toggleAutoSaveRule: (ruleId: string) => void
  getTotalSavings: () => number
  getGoalProgress: (goalId: string) => number
  markInsightAsRead: (insightId: string) => void
  loading: boolean
}

const PiggybankContext = createContext<PiggybankContextType | undefined>(undefined)

export function PiggybankProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<PiggybankAccount[]>([])
  const [goals, setGoals] = useState<SavingsGoal[]>([])
  const [transactions, setTransactions] = useState<SavingsTransaction[]>([])
  const [autoSaveRules, setAutoSaveRules] = useState<AutoSaveRule[]>([])
  const [insights, setInsights] = useState<SavingsInsight[]>([])
  const [loading, setLoading] = useState(false)

  // Load data from localStorage on mount
  useEffect(() => {
    const savedAccounts = localStorage.getItem("quickcash_piggybank_accounts")
    const savedGoals = localStorage.getItem("quickcash_savings_goals")
    const savedTransactions = localStorage.getItem("quickcash_savings_transactions")
    const savedRules = localStorage.getItem("quickcash_autosave_rules")
    const savedInsights = localStorage.getItem("quickcash_savings_insights")

    if (savedAccounts) {
      setAccounts(JSON.parse(savedAccounts))
    } else {
      // Initialize with default piggybank
      const defaultAccount: PiggybankAccount = {
        id: "1",
        userId: "current-user",
        name: "My Savings",
        balance: 2500,
        totalSaved: 15000,
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        lastDepositAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        isActive: true,
      }
      setAccounts([defaultAccount])
    }

    if (savedGoals) {
      setGoals(JSON.parse(savedGoals))
    } else {
      // Initialize with sample goals
      const sampleGoals: SavingsGoal[] = [
        {
          id: "1",
          userId: "current-user",
          piggybankId: "1",
          title: "Emergency Fund",
          description: "Build 6 months of expenses",
          targetAmount: 50000,
          currentAmount: 15000,
          targetDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
          category: "emergency",
          priority: "high",
          status: "active",
          createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        },
        {
          id: "2",
          userId: "current-user",
          piggybankId: "1",
          title: "Loan Prepayment",
          description: "Save for early loan closure",
          targetAmount: 25000,
          currentAmount: 8500,
          targetDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
          category: "loan_payment",
          priority: "medium",
          status: "active",
          createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
        },
      ]
      setGoals(sampleGoals)
    }

    if (savedTransactions) {
      setTransactions(JSON.parse(savedTransactions))
    }

    if (savedRules) {
      setAutoSaveRules(JSON.parse(savedRules))
    }

    if (savedInsights) {
      setInsights(JSON.parse(savedInsights))
    } else {
      // Initialize with sample insights
      const sampleInsights: SavingsInsight[] = [
        {
          id: "1",
          userId: "current-user",
          type: "goal_progress",
          title: "Great Progress!",
          message: "You're 30% towards your Emergency Fund goal. Keep it up!",
          actionable: false,
          priority: "medium",
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          isRead: false,
        },
        {
          id: "2",
          userId: "current-user",
          type: "recommendation",
          title: "Enable Round-up Savings",
          message: "Round up your transactions to save an extra ₹500-800 per month automatically.",
          actionable: true,
          priority: "high",
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          isRead: false,
        },
      ]
      setInsights(sampleInsights)
    }
  }, [])

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem("quickcash_piggybank_accounts", JSON.stringify(accounts))
  }, [accounts])

  useEffect(() => {
    localStorage.setItem("quickcash_savings_goals", JSON.stringify(goals))
  }, [goals])

  useEffect(() => {
    localStorage.setItem("quickcash_savings_transactions", JSON.stringify(transactions))
  }, [transactions])

  useEffect(() => {
    localStorage.setItem("quickcash_autosave_rules", JSON.stringify(autoSaveRules))
  }, [autoSaveRules])

  useEffect(() => {
    localStorage.setItem("quickcash_savings_insights", JSON.stringify(insights))
  }, [insights])

  const createPiggybank = async (name: string) => {
    setLoading(true)

    await new Promise((resolve) => setTimeout(resolve, 1000))

    const newAccount: PiggybankAccount = {
      id: Date.now().toString(),
      userId: "current-user",
      name,
      balance: 0,
      totalSaved: 0,
      createdAt: new Date(),
      isActive: true,
    }

    setAccounts((prev) => [...prev, newAccount])
    setLoading(false)
  }

  const createGoal = async (goalData: Omit<SavingsGoal, "id" | "createdAt" | "currentAmount">) => {
    setLoading(true)

    await new Promise((resolve) => setTimeout(resolve, 1000))

    const newGoal: SavingsGoal = {
      ...goalData,
      id: Date.now().toString(),
      currentAmount: 0,
      createdAt: new Date(),
    }

    setGoals((prev) => [...prev, newGoal])
    setLoading(false)
  }

  const deposit = async (piggybankId: string, amount: number, description: string, goalId?: string) => {
    setLoading(true)

    await new Promise((resolve) => setTimeout(resolve, 500))

    // Update piggybank balance
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === piggybankId
          ? {
              ...acc,
              balance: acc.balance + amount,
              totalSaved: acc.totalSaved + amount,
              lastDepositAt: new Date(),
            }
          : acc,
      ),
    )

    // Update goal if specified
    if (goalId) {
      setGoals((prev) =>
        prev.map((goal) =>
          goal.id === goalId
            ? {
                ...goal,
                currentAmount: goal.currentAmount + amount,
                status: goal.currentAmount + amount >= goal.targetAmount ? "completed" : goal.status,
                completedAt: goal.currentAmount + amount >= goal.targetAmount ? new Date() : goal.completedAt,
              }
            : goal,
        ),
      )
    }

    // Add transaction
    const transaction: SavingsTransaction = {
      id: Date.now().toString(),
      piggybankId,
      goalId,
      type: "deposit",
      amount,
      description,
      date: new Date(),
      source: "manual",
    }

    setTransactions((prev) => [transaction, ...prev])

    // Create insight for milestone
    if (amount >= 1000) {
      const insight: SavingsInsight = {
        id: Date.now().toString(),
        userId: "current-user",
        type: "milestone",
        title: "Great Deposit!",
        message: `You just saved ₹${amount.toLocaleString()}. You're building great saving habits!`,
        actionable: false,
        priority: "medium",
        createdAt: new Date(),
        isRead: false,
      }
      setInsights((prev) => [insight, ...prev])
    }

    setLoading(false)
  }

  const withdraw = async (
    piggybankId: string,
    amount: number,
    description: string,
    purpose?: "loan_payment" | "emi_payment",
  ) => {
    setLoading(true)

    await new Promise((resolve) => setTimeout(resolve, 500))

    // Update piggybank balance
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === piggybankId ? { ...acc, balance: Math.max(0, acc.balance - amount) } : acc)),
    )

    // Add transaction
    const transaction: SavingsTransaction = {
      id: Date.now().toString(),
      piggybankId,
      type: purpose === "loan_payment" ? "loan_payment" : purpose === "emi_payment" ? "emi_payment" : "withdrawal",
      amount,
      description,
      date: new Date(),
      source: "manual",
    }

    setTransactions((prev) => [transaction, ...prev])
    setLoading(false)
  }

  const createAutoSaveRule = async (ruleData: Omit<AutoSaveRule, "id" | "createdAt">) => {
    setLoading(true)

    await new Promise((resolve) => setTimeout(resolve, 1000))

    const newRule: AutoSaveRule = {
      ...ruleData,
      id: Date.now().toString(),
      createdAt: new Date(),
    }

    setAutoSaveRules((prev) => [...prev, newRule])
    setLoading(false)
  }

  const toggleAutoSaveRule = (ruleId: string) => {
    setAutoSaveRules((prev) => prev.map((rule) => (rule.id === ruleId ? { ...rule, isActive: !rule.isActive } : rule)))
  }

  const getTotalSavings = () => {
    return accounts.reduce((total, acc) => total + acc.balance, 0)
  }

  const getGoalProgress = (goalId: string) => {
    const goal = goals.find((g) => g.id === goalId)
    if (!goal) return 0
    return Math.min(100, (goal.currentAmount / goal.targetAmount) * 100)
  }

  const markInsightAsRead = (insightId: string) => {
    setInsights((prev) => prev.map((insight) => (insight.id === insightId ? { ...insight, isRead: true } : insight)))
  }

  return (
    <PiggybankContext.Provider
      value={{
        accounts,
        goals,
        transactions,
        autoSaveRules,
        insights,
        createPiggybank,
        createGoal,
        deposit,
        withdraw,
        createAutoSaveRule,
        toggleAutoSaveRule,
        getTotalSavings,
        getGoalProgress,
        markInsightAsRead,
        loading,
      }}
    >
      {children}
    </PiggybankContext.Provider>
  )
}

export function usePiggybank() {
  const context = useContext(PiggybankContext)
  if (context === undefined) {
    throw new Error("usePiggybank must be used within a PiggybankProvider")
  }
  return context
}
