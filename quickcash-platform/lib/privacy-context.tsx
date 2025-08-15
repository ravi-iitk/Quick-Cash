"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import type { PrivacySettings } from "./privacy-utils"
import { defaultPrivacySettings } from "./privacy-utils"

interface PrivacyContextType {
  privacySettings: PrivacySettings
  updatePrivacySettings: (settings: Partial<PrivacySettings>) => void
  setPrivacyLevel: (settings: PrivacySettings) => void
  isLoading: boolean
}

const PrivacyContext = createContext<PrivacyContextType | undefined>(undefined)

export function PrivacyProvider({ children }: { children: React.ReactNode }) {
  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>(defaultPrivacySettings)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Load privacy settings from localStorage
    const stored = localStorage.getItem("quickcash-privacy-settings")
    if (stored) {
      try {
        setPrivacySettings(JSON.parse(stored))
      } catch (error) {
        console.error("Failed to parse privacy settings:", error)
      }
    }
    setIsLoading(false)
  }, [])

  const updatePrivacySettings = (newSettings: Partial<PrivacySettings>) => {
    const updated = { ...privacySettings, ...newSettings }
    setPrivacySettings(updated)
    localStorage.setItem("quickcash-privacy-settings", JSON.stringify(updated))
  }

  const setPrivacyLevel = (settings: PrivacySettings) => {
    setPrivacySettings(settings)
    localStorage.setItem("quickcash-privacy-settings", JSON.stringify(settings))
  }

  return (
    <PrivacyContext.Provider value={{ privacySettings, updatePrivacySettings, setPrivacyLevel, isLoading }}>
      {children}
    </PrivacyContext.Provider>
  )
}

export function usePrivacy() {
  const context = useContext(PrivacyContext)
  if (context === undefined) {
    throw new Error("usePrivacy must be used within a PrivacyProvider")
  }
  return context
}
