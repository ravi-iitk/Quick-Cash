import type { User } from "./types"

export interface PrivacySettings {
  showCibilScore: boolean
  showIncomeRange: boolean
  showExactExperience: boolean
  showIndustryType: boolean
  showEmploymentType: boolean
  allowDirectContact: boolean
  showTransactionHistory: boolean
}

export const defaultPrivacySettings: PrivacySettings = {
  showCibilScore: true,
  showIncomeRange: false,
  showExactExperience: true,
  showIndustryType: true,
  showEmploymentType: true,
  allowDirectContact: false,
  showTransactionHistory: false,
}

// Utility functions for data masking
export const maskPersonalInfo = {
  phone: (phone: string): string => {
    if (phone.length < 4) return phone
    return phone.slice(0, -4).replace(/\d/g, "*") + phone.slice(-4)
  },

  email: (email: string): string => {
    const [username, domain] = email.split("@")
    if (username.length <= 2) return email
    return username.slice(0, 2) + "*".repeat(username.length - 2) + "@" + domain
  },

  panNumber: (pan: string): string => {
    if (pan.length < 4) return pan
    return pan.slice(0, 2) + "*".repeat(pan.length - 4) + pan.slice(-2)
  },

  aadharNumber: (aadhar: string): string => {
    return aadhar.replace(/\d(?=\d{4})/g, "*")
  },

  address: (address: string): string => {
    const parts = address.split(",")
    if (parts.length <= 1) return "Location Hidden"
    return parts.slice(-2).join(",").trim() // Show only city and state
  },
}

// Create privacy-aware public profile
export const createPublicProfile = (user: User, privacySettings: PrivacySettings) => {
  return {
    id: user.id,
    kycStatus: user.kycStatus,
    employmentType: privacySettings.showEmploymentType ? user.employmentType : "Verified Professional",
    employmentVerified: user.publicProfile.employmentVerified,
    cibilScoreRange: privacySettings.showCibilScore ? user.publicProfile.cibilScoreRange : "Verified",
    experienceYears: privacySettings.showExactExperience
      ? user.publicProfile.experienceYears
      : user.publicProfile.experienceYears > 5
        ? "5+"
        : "3+",
    industryType: privacySettings.showIndustryType ? user.publicProfile.industryType : "Professional Services",
    monthlyIncomeRange: privacySettings.showIncomeRange ? user.publicProfile.monthlyIncomeRange : "Not Disclosed",
    contactInfo: {
      phone: privacySettings.allowDirectContact ? user.phone : maskPersonalInfo.phone(user.phone),
      email: privacySettings.allowDirectContact ? user.email : maskPersonalInfo.email(user.email),
    },
  }
}

// Privacy levels for quick settings
export const privacyLevels = {
  open: {
    name: "Open",
    description: "Share most information for better matching",
    settings: {
      showCibilScore: true,
      showIncomeRange: true,
      showExactExperience: true,
      showIndustryType: true,
      showEmploymentType: true,
      allowDirectContact: true,
      showTransactionHistory: true,
    } as PrivacySettings,
  },
  balanced: {
    name: "Balanced",
    description: "Share essential information while maintaining privacy",
    settings: {
      showCibilScore: true,
      showIncomeRange: false,
      showExactExperience: true,
      showIndustryType: true,
      showEmploymentType: true,
      allowDirectContact: false,
      showTransactionHistory: false,
    } as PrivacySettings,
  },
  private: {
    name: "Private",
    description: "Minimal information sharing for maximum privacy",
    settings: {
      showCibilScore: false,
      showIncomeRange: false,
      showExactExperience: false,
      showIndustryType: false,
      showEmploymentType: false,
      allowDirectContact: false,
      showTransactionHistory: false,
    } as PrivacySettings,
  },
}
