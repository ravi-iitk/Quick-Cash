"use client"

import type React from "react"
import { createContext, useContext, useState } from "react"
import type { KYCDocument } from "./types"

interface KYCContextType {
  documents: KYCDocument[]
  uploadDocument: (documentType: KYCDocument["documentType"], file: File) => Promise<boolean>
  getDocumentStatus: (documentType: KYCDocument["documentType"]) => KYCDocument["status"] | null
  isLoading: boolean
}

const KYCContext = createContext<KYCContextType | undefined>(undefined)

export function KYCProvider({ children }: { children: React.ReactNode }) {
  const [documents, setDocuments] = useState<KYCDocument[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const uploadDocument = async (documentType: KYCDocument["documentType"], file: File): Promise<boolean> => {
    setIsLoading(true)

    // Simulate file upload delay
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Create mock document URL (in real app, this would be actual file upload)
    const documentUrl = URL.createObjectURL(file)

    const newDocument: KYCDocument = {
      id: Date.now().toString(),
      userId: "current-user", // In real app, get from auth context
      documentType,
      documentUrl,
      status: "pending",
      uploadedAt: new Date(),
    }

    // Remove existing document of same type and add new one
    setDocuments((prev) => [...prev.filter((doc) => doc.documentType !== documentType), newDocument])

    // Simulate verification process - auto-approve after 3 seconds
    setTimeout(() => {
      setDocuments((prev) =>
        prev.map((doc) => (doc.id === newDocument.id ? { ...doc, status: "verified" as const } : doc)),
      )
    }, 3000)

    setIsLoading(false)
    return true
  }

  const getDocumentStatus = (documentType: KYCDocument["documentType"]): KYCDocument["status"] | null => {
    const document = documents.find((doc) => doc.documentType === documentType)
    return document?.status || null
  }

  return (
    <KYCContext.Provider value={{ documents, uploadDocument, getDocumentStatus, isLoading }}>
      {children}
    </KYCContext.Provider>
  )
}

export function useKYC() {
  const context = useContext(KYCContext)
  if (context === undefined) {
    throw new Error("useKYC must be used within a KYCProvider")
  }
  return context
}
