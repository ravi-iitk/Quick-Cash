// User and KYC related types
export interface User {
  id: string
  email: string
  phone: string
  kycStatus: "pending" | "verified" | "rejected"
  employmentType: "salaried" | "employer"
  cibilScore?: number
  createdAt: Date
  // Personal details (hidden from other users)
  personalDetails: {
    name: string
    address: string
    panNumber: string
    aadharNumber: string
  }
  // Public profile (visible to other users)
  publicProfile: {
    employmentVerified: boolean
    cibilScoreRange: string // e.g., "750-800"
    experienceYears: number
    industryType: string
    monthlyIncomeRange: string
  }
}

export interface KYCDocument {
  id: string
  userId: string
  documentType: "pan" | "aadhar" | "salary_slip" | "bank_statement" | "employment_letter"
  documentUrl: string
  status: "pending" | "verified" | "rejected"
  uploadedAt: Date
}

export interface BankAccount {
  id: string
  userId: string
  accountNumber: string
  ifscCode: string
  bankName: string
  accountHolderName: string
  accountType: "savings" | "current"
  isVerified: boolean
  isPrimary: boolean
  balance?: number // For display purposes in mock data
  createdAt: Date
  verifiedAt?: Date
}

export interface BankVerification {
  id: string
  accountId: string
  verificationMethod: "penny_drop" | "bank_statement" | "net_banking"
  status: "pending" | "verified" | "failed"
  attempts: number
  lastAttemptAt: Date
}

export interface LoanRequest {
  id: string
  borrowerId: string
  amount: number
  purpose: string
  interestRate: number
  duration: number // in months
  status: "active" | "funded" | "repaid" | "defaulted"
  createdAt: Date
  fundedAt?: Date
  lenderId?: string
}

export interface LoanOffer {
  id: string
  lenderId: string
  maxAmount: number
  minInterestRate: number
  maxDuration: number
  status: "active" | "paused"
  createdAt: Date
}

export interface Transaction {
  id: string
  loanId: string
  type: "disbursement" | "repayment"
  amount: number
  date: Date
  status: "completed" | "pending" | "failed"
}

// Customer service types for support tickets and chat
export interface SupportTicket {
  id: string
  userId: string
  subject: string
  description: string
  category: "technical" | "account" | "loan" | "payment" | "kyc" | "general"
  priority: "low" | "medium" | "high" | "urgent"
  status: "open" | "in-progress" | "resolved" | "closed"
  createdAt: Date
  updatedAt: Date
  resolvedAt?: Date
  assignedAgent?: string
  messages: SupportMessage[]
}

export interface SupportMessage {
  id: string
  ticketId: string
  senderId: string
  senderType: "user" | "agent"
  message: string
  attachments?: string[]
  createdAt: Date
}

export interface FAQ {
  id: string
  question: string
  answer: string
  category: string
  tags: string[]
  helpful: number
  notHelpful: number
}

export interface LiveChatSession {
  id: string
  userId: string
  agentId?: string
  status: "waiting" | "active" | "ended"
  startedAt: Date
  endedAt?: Date
  messages: ChatMessage[]
}

export interface ChatMessage {
  id: string
  sessionId: string
  senderId: string
  senderType: "user" | "agent" | "system"
  message: string
  timestamp: Date
}

// CIBIL monitoring types for score tracking and email reports
export interface CibilScoreHistory {
  id: string
  userId: string
  score: number
  date: Date
  factors: CibilFactor[]
  reportSource: "manual" | "auto_fetch" | "bureau_update"
}

export interface CibilFactor {
  id: string
  category: "payment_history" | "credit_utilization" | "credit_length" | "credit_mix" | "new_credit"
  impact: "positive" | "negative" | "neutral"
  description: string
  weight: number // 1-10 scale
}

export interface CibilAlert {
  id: string
  userId: string
  type: "score_increase" | "score_decrease" | "significant_change" | "monthly_report"
  message: string
  scoreChange?: number
  previousScore?: number
  currentScore?: number
  createdAt: Date
  isRead: boolean
}

export interface EmailReport {
  id: string
  userId: string
  reportType: "monthly_cibil" | "score_change" | "improvement_tips"
  emailAddress: string
  sentAt: Date
  status: "sent" | "failed" | "pending"
  content: {
    subject: string
    summary: string
    scoreData: any
    recommendations: string[]
  }
}

export interface CibilInsight {
  id: string
  category: string
  title: string
  description: string
  actionable: boolean
  priority: "low" | "medium" | "high"
  estimatedImpact: string
}

// Digital piggybank types for savings and goal management
export interface PiggybankAccount {
  id: string
  userId: string
  name: string
  balance: number
  totalSaved: number
  createdAt: Date
  lastDepositAt?: Date
  isActive: boolean
}

export interface SavingsGoal {
  id: string
  userId: string
  piggybankId: string
  title: string
  description?: string
  targetAmount: number
  currentAmount: number
  targetDate: Date
  category: "emergency" | "loan_payment" | "emi" | "vacation" | "purchase" | "other"
  priority: "low" | "medium" | "high"
  status: "active" | "completed" | "paused"
  createdAt: Date
  completedAt?: Date
}

export interface SavingsTransaction {
  id: string
  piggybankId: string
  goalId?: string
  type: "deposit" | "withdrawal" | "goal_transfer" | "loan_payment" | "emi_payment"
  amount: number
  description: string
  date: Date
  source: "manual" | "auto_save" | "round_up" | "scheduled"
  relatedLoanId?: string
}

export interface AutoSaveRule {
  id: string
  userId: string
  piggybankId: string
  type: "round_up" | "percentage" | "fixed_amount" | "spare_change"
  isActive: boolean
  settings: {
    percentage?: number
    fixedAmount?: number
    frequency?: "daily" | "weekly" | "monthly"
    roundUpMultiple?: number
  }
  createdAt: Date
}

export interface SavingsInsight {
  id: string
  userId: string
  type: "goal_progress" | "saving_streak" | "milestone" | "recommendation"
  title: string
  message: string
  actionable: boolean
  priority: "low" | "medium" | "high"
  createdAt: Date
  isRead: boolean
}
