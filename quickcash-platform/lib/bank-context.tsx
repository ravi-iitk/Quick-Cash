"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import type { BankAccount, BankVerification } from "./types"

interface BankContextType {
  accounts: BankAccount[]
  verifications: BankVerification[]
  addAccount: (account: Omit<BankAccount, "id" | "createdAt" | "isVerified">) => Promise<void>
  verifyAccount: (accountId: string, method: BankVerification["verificationMethod"]) => Promise<void>
  setPrimaryAccount: (accountId: string) => void
  removeAccount: (accountId: string) => void
  loading: boolean
}

const BankContext = createContext<BankContextType | undefined>(undefined)

export function BankProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<BankAccount[]>([])
  const [verifications, setVerifications] = useState<BankVerification[]>([])
  const [loading, setLoading] = useState(false)

  // Load accounts from localStorage on mount
  useEffect(() => {
    const savedAccounts = localStorage.getItem("quickcash_bank_accounts")
    const savedVerifications = localStorage.getItem("quickcash_bank_verifications")

    if (savedAccounts) {
      setAccounts(JSON.parse(savedAccounts))
    }
    if (savedVerifications) {
      setVerifications(JSON.parse(savedVerifications))
    }
  }, [])

  // Save to localStorage whenever accounts change
  useEffect(() => {
    localStorage.setItem("quickcash_bank_accounts", JSON.stringify(accounts))
  }, [accounts])

  useEffect(() => {
    localStorage.setItem("quickcash_bank_verifications", JSON.stringify(verifications))
  }, [verifications])

  const addAccount = async (accountData: Omit<BankAccount, "id" | "createdAt" | "isVerified">) => {
    setLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const newAccount: BankAccount = {
      ...accountData,
      id: Date.now().toString(),
      createdAt: new Date(),
      isVerified: false,
      isPrimary: accounts.length === 0, // First account becomes primary
      balance: Math.floor(Math.random() * 100000) + 10000, // Mock balance
    }

    setAccounts((prev) => [...prev, newAccount])
    setLoading(false)
  }

  const verifyAccount = async (accountId: string, method: BankVerification["verificationMethod"]) => {
    setLoading(true)

    // Simulate verification process
    await new Promise((resolve) => setTimeout(resolve, 2000))

    const verification: BankVerification = {
      id: Date.now().toString(),
      accountId,
      verificationMethod: method,
      status: Math.random() > 0.2 ? "verified" : "failed", // 80% success rate
      attempts: 1,
      lastAttemptAt: new Date(),
    }

    setVerifications((prev) => [...prev, verification])

    if (verification.status === "verified") {
      setAccounts((prev) =>
        prev.map((acc) => (acc.id === accountId ? { ...acc, isVerified: true, verifiedAt: new Date() } : acc)),
      )
    }

    setLoading(false)
  }

  const setPrimaryAccount = (accountId: string) => {
    setAccounts((prev) =>
      prev.map((acc) => ({
        ...acc,
        isPrimary: acc.id === accountId,
      })),
    )
  }

  const removeAccount = (accountId: string) => {
    setAccounts((prev) => prev.filter((acc) => acc.id !== accountId))
    setVerifications((prev) => prev.filter((ver) => ver.accountId !== accountId))
  }

  return (
    <BankContext.Provider
      value={{
        accounts,
        verifications,
        addAccount,
        verifyAccount,
        setPrimaryAccount,
        removeAccount,
        loading,
      }}
    >
      {children}
    </BankContext.Provider>
  )
}

export function useBank() {
  const context = useContext(BankContext)
  if (context === undefined) {
    throw new Error("useBank must be used within a BankProvider")
  }
  return context
}
