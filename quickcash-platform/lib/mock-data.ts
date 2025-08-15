import type { User, LoanRequest, LoanOffer } from "./types"

export const mockUsers: User[] = [
  {
    id: "1",
    email: "john@example.com",
    phone: "+91-9876543210",
    kycStatus: "verified",
    employmentType: "salaried",
    cibilScore: 780,
    createdAt: new Date("2024-01-15"),
    personalDetails: {
      name: "John Doe",
      address: "123 Main St, Mumbai",
      panNumber: "ABCDE1234F",
      aadharNumber: "1234-5678-9012",
    },
    publicProfile: {
      employmentVerified: true,
      cibilScoreRange: "750-800",
      experienceYears: 5,
      industryType: "IT Services",
      monthlyIncomeRange: "50K-75K",
    },
  },
  {
    id: "2",
    email: "sarah@example.com",
    phone: "+91-9876543211",
    kycStatus: "verified",
    employmentType: "employer",
    cibilScore: 820,
    createdAt: new Date("2024-02-10"),
    personalDetails: {
      name: "Sarah Smith",
      address: "456 Business Ave, Delhi",
      panNumber: "FGHIJ5678K",
      aadharNumber: "5678-9012-3456",
    },
    publicProfile: {
      employmentVerified: true,
      cibilScoreRange: "800+",
      experienceYears: 8,
      industryType: "Finance",
      monthlyIncomeRange: "1L+",
    },
  },
]

export const mockLoanRequests: LoanRequest[] = [
  {
    id: "1",
    borrowerId: "1",
    amount: 50000,
    purpose: "Medical Emergency",
    interestRate: 12,
    duration: 6,
    status: "active",
    createdAt: new Date("2024-03-01"),
  },
  {
    id: "2",
    borrowerId: "1",
    amount: 25000,
    purpose: "Home Renovation",
    interestRate: 10,
    duration: 12,
    status: "funded",
    createdAt: new Date("2024-02-15"),
    fundedAt: new Date("2024-02-20"),
    lenderId: "2",
  },
]

export const mockLoanOffers: LoanOffer[] = [
  {
    id: "1",
    lenderId: "2",
    maxAmount: 100000,
    minInterestRate: 8,
    maxDuration: 24,
    status: "active",
    createdAt: new Date("2024-02-01"),
  },
]
