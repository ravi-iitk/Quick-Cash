"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import type { SupportTicket, SupportMessage, FAQ, LiveChatSession, ChatMessage } from "./types"

interface SupportContextType {
  tickets: SupportTicket[]
  faqs: FAQ[]
  activeChatSession: LiveChatSession | null
  createTicket: (ticket: Omit<SupportTicket, "id" | "createdAt" | "updatedAt" | "messages">) => Promise<void>
  addMessageToTicket: (ticketId: string, message: string) => Promise<void>
  startLiveChat: () => Promise<void>
  sendChatMessage: (message: string) => Promise<void>
  endLiveChat: () => void
  searchFAQs: (query: string) => FAQ[]
  loading: boolean
}

const SupportContext = createContext<SupportContextType | undefined>(undefined)

// Mock FAQs data
const mockFAQs: FAQ[] = [
  {
    id: "1",
    question: "How do I verify my KYC documents?",
    answer:
      "To verify your KYC documents, go to the KYC section in your dashboard and upload the required documents: PAN card, Aadhar card, salary slips, bank statements, and employment letter. Our team will review and verify them within 24-48 hours.",
    category: "KYC",
    tags: ["kyc", "verification", "documents"],
    helpful: 45,
    notHelpful: 3,
  },
  {
    id: "2",
    question: "What is the maximum loan amount I can borrow?",
    answer:
      "The maximum loan amount depends on your CIBIL score, monthly income, and employment verification. Generally, you can borrow up to 3-5 times your monthly salary. Complete your KYC verification to see your personalized loan limit.",
    category: "Loans",
    tags: ["loan", "amount", "limit", "borrowing"],
    helpful: 38,
    notHelpful: 2,
  },
  {
    id: "3",
    question: "How do I link my bank account?",
    answer:
      'Go to Bank Accounts in your dashboard menu, click "Add Account", and enter your bank details. We will verify your account through a small penny drop transaction or bank statement verification.',
    category: "Banking",
    tags: ["bank", "account", "linking", "verification"],
    helpful: 52,
    notHelpful: 1,
  },
  {
    id: "4",
    question: "What are the interest rates for loans?",
    answer:
      "Interest rates vary based on your credit profile, loan amount, and duration. Rates typically range from 12% to 24% per annum. Better CIBIL scores get lower interest rates.",
    category: "Loans",
    tags: ["interest", "rates", "loans", "cibil"],
    helpful: 41,
    notHelpful: 4,
  },
  {
    id: "5",
    question: "Is my personal information safe?",
    answer:
      "Yes, we use bank-grade security and encryption. Your personal details like name and address are never shared with other users. Only your KYC verification status and professional details are visible to potential lenders.",
    category: "Privacy",
    tags: ["privacy", "security", "personal", "information"],
    helpful: 67,
    notHelpful: 2,
  },
]

export function SupportProvider({ children }: { children: React.ReactNode }) {
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [faqs] = useState<FAQ[]>(mockFAQs)
  const [activeChatSession, setActiveChatSession] = useState<LiveChatSession | null>(null)
  const [loading, setLoading] = useState(false)

  // Load tickets from localStorage on mount
  useEffect(() => {
    const savedTickets = localStorage.getItem("quickcash_support_tickets")
    if (savedTickets) {
      setTickets(JSON.parse(savedTickets))
    }
  }, [])

  // Save tickets to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("quickcash_support_tickets", JSON.stringify(tickets))
  }, [tickets])

  const createTicket = async (ticketData: Omit<SupportTicket, "id" | "createdAt" | "updatedAt" | "messages">) => {
    setLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const newTicket: SupportTicket = {
      ...ticketData,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
      messages: [],
    }

    setTickets((prev) => [newTicket, ...prev])
    setLoading(false)
  }

  const addMessageToTicket = async (ticketId: string, message: string) => {
    setLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500))

    const newMessage: SupportMessage = {
      id: Date.now().toString(),
      ticketId,
      senderId: "current-user",
      senderType: "user",
      message,
      createdAt: new Date(),
    }

    setTickets((prev) =>
      prev.map((ticket) =>
        ticket.id === ticketId
          ? {
              ...ticket,
              messages: [...ticket.messages, newMessage],
              updatedAt: new Date(),
              status: ticket.status === "resolved" ? "open" : ticket.status,
            }
          : ticket,
      ),
    )

    // Simulate agent response after 2 seconds
    setTimeout(() => {
      const agentResponse: SupportMessage = {
        id: (Date.now() + 1).toString(),
        ticketId,
        senderId: "agent-1",
        senderType: "agent",
        message: "Thank you for your message. Our team is reviewing your request and will get back to you shortly.",
        createdAt: new Date(),
      }

      setTickets((prev) =>
        prev.map((ticket) =>
          ticket.id === ticketId
            ? {
                ...ticket,
                messages: [...ticket.messages, agentResponse],
                updatedAt: new Date(),
                status: "in-progress",
              }
            : ticket,
        ),
      )
    }, 2000)

    setLoading(false)
  }

  const startLiveChat = async () => {
    setLoading(true)

    // Simulate connecting to agent
    await new Promise((resolve) => setTimeout(resolve, 1500))

    const chatSession: LiveChatSession = {
      id: Date.now().toString(),
      userId: "current-user",
      agentId: "agent-1",
      status: "active",
      startedAt: new Date(),
      messages: [
        {
          id: "1",
          sessionId: Date.now().toString(),
          senderId: "agent-1",
          senderType: "agent",
          message: "Hello! I'm here to help you with any questions about QuickCash. How can I assist you today?",
          timestamp: new Date(),
        },
      ],
    }

    setActiveChatSession(chatSession)
    setLoading(false)
  }

  const sendChatMessage = async (message: string) => {
    if (!activeChatSession) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sessionId: activeChatSession.id,
      senderId: "current-user",
      senderType: "user",
      message,
      timestamp: new Date(),
    }

    setActiveChatSession((prev) =>
      prev
        ? {
            ...prev,
            messages: [...prev.messages, userMessage],
          }
        : null,
    )

    // Simulate agent response
    setTimeout(() => {
      const agentResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sessionId: activeChatSession.id,
        senderId: "agent-1",
        senderType: "agent",
        message:
          "I understand your concern. Let me help you with that. Could you provide more details about your specific situation?",
        timestamp: new Date(),
      }

      setActiveChatSession((prev) =>
        prev
          ? {
              ...prev,
              messages: [...prev.messages, agentResponse],
            }
          : null,
      )
    }, 1000)
  }

  const endLiveChat = () => {
    setActiveChatSession(null)
  }

  const searchFAQs = (query: string): FAQ[] => {
    if (!query.trim()) return faqs

    const lowercaseQuery = query.toLowerCase()
    return faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(lowercaseQuery) ||
        faq.answer.toLowerCase().includes(lowercaseQuery) ||
        faq.tags.some((tag) => tag.toLowerCase().includes(lowercaseQuery)),
    )
  }

  return (
    <SupportContext.Provider
      value={{
        tickets,
        faqs,
        activeChatSession,
        createTicket,
        addMessageToTicket,
        startLiveChat,
        sendChatMessage,
        endLiveChat,
        searchFAQs,
        loading,
      }}
    >
      {children}
    </SupportContext.Provider>
  )
}

export function useSupport() {
  const context = useContext(SupportContext)
  if (context === undefined) {
    throw new Error("useSupport must be used within a SupportProvider")
  }
  return context
}
