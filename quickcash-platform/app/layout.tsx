import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"
import { AuthProvider } from "@/lib/auth-context"
import { KYCProvider } from "@/lib/kyc-context"
import { PrivacyProvider } from "@/lib/privacy-context"
import { BankProvider } from "@/lib/bank-context"
import { SupportProvider } from "@/lib/support-context"
import { CibilProvider } from "@/lib/cibil-context"
import { PiggybankProvider } from "@/lib/piggybank-context"

export const metadata: Metadata = {
  title: "QuickCash - Instant Money Lending & Borrowing",
  description: "Secure peer-to-peer lending platform with KYC verification and privacy protection",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body>
        <AuthProvider>
          <KYCProvider>
            <PrivacyProvider>
              <BankProvider>
                <SupportProvider>
                  <CibilProvider>
                    <PiggybankProvider>{children}</PiggybankProvider>
                  </CibilProvider>
                </SupportProvider>
              </BankProvider>
            </PrivacyProvider>
          </KYCProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
