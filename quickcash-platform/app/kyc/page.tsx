"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import {
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  Shield,
  ArrowLeft,
  Building,
  CreditCard,
  User,
  Banknote,
} from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useKYC } from "@/lib/kyc-context"
import { AuthGuard } from "@/components/auth-guard"
import Link from "next/link"

const documentTypes = [
  {
    type: "pan" as const,
    label: "PAN Card",
    description: "Upload clear photo of your PAN card",
    icon: CreditCard,
    required: true,
  },
  {
    type: "aadhar" as const,
    label: "Aadhar Card",
    description: "Upload clear photo of your Aadhar card",
    icon: User,
    required: true,
  },
  {
    type: "salary_slip" as const,
    label: "Salary Slip",
    description: "Upload latest 3 months salary slips",
    icon: FileText,
    required: true,
  },
  {
    type: "bank_statement" as const,
    label: "Bank Statement",
    description: "Upload last 6 months bank statement",
    icon: Banknote,
    required: true,
  },
  {
    type: "employment_letter" as const,
    label: "Employment Letter",
    description: "Upload employment verification letter",
    icon: Building,
    required: false,
  },
]

function DocumentUploadCard({
  documentType,
  label,
  description,
  icon: Icon,
  required,
}: {
  documentType: any
  label: string
  description: string
  icon: any
  required: boolean
}) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const { uploadDocument, getDocumentStatus, isLoading } = useKYC()

  const status = getDocumentStatus(documentType)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  const handleUpload = async () => {
    if (selectedFile) {
      await uploadDocument(documentType, selectedFile)
      setSelectedFile(null)
    }
  }

  const getStatusBadge = () => {
    switch (status) {
      case "verified":
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Verified
          </Badge>
        )
      case "pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        )
      case "rejected":
        return (
          <Badge className="bg-red-100 text-red-800">
            <XCircle className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        )
      default:
        return required ? <Badge variant="outline">Required</Badge> : <Badge variant="secondary">Optional</Badge>
    }
  }

  return (
    <Card className={`${status === "verified" ? "border-green-200 bg-green-50/50" : ""}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                status === "verified" ? "bg-green-100" : "bg-gray-100"
              }`}
            >
              <Icon className={`w-5 h-5 ${status === "verified" ? "text-green-600" : "text-gray-600"}`} />
            </div>
            <div>
              <CardTitle className="text-lg">{label}</CardTitle>
              <CardDescription className="text-sm">{description}</CardDescription>
            </div>
          </div>
          {getStatusBadge()}
        </div>
      </CardHeader>
      <CardContent>
        {status !== "verified" && (
          <div className="space-y-3">
            <div>
              <Input type="file" accept="image/*,.pdf" onChange={handleFileSelect} disabled={isLoading} />
            </div>
            {selectedFile && (
              <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <span className="text-sm text-gray-600">{selectedFile.name}</span>
                <Button size="sm" onClick={handleUpload} disabled={isLoading}>
                  {isLoading ? "Uploading..." : "Upload"}
                </Button>
              </div>
            )}
          </div>
        )}
        {status === "pending" && (
          <Alert>
            <Clock className="w-4 h-4" />
            <AlertDescription>Document uploaded successfully. Verification in progress...</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}

function PersonalDetailsForm() {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    name: user?.personalDetails.name || "",
    address: user?.personalDetails.address || "",
    panNumber: user?.personalDetails.panNumber || "",
    aadharNumber: user?.personalDetails.aadharNumber || "",
    experienceYears: user?.publicProfile.experienceYears || 0,
    industryType: user?.publicProfile.industryType || "",
    monthlyIncomeRange: user?.publicProfile.monthlyIncomeRange || "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // In real app, update user profile
    console.log("Updating profile:", formData)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="w-5 h-5" />
          Personal Information
        </CardTitle>
        <CardDescription>This information will be kept private and used only for verification</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Enter your full name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pan">PAN Number</Label>
              <Input
                id="pan"
                value={formData.panNumber}
                onChange={(e) => setFormData((prev) => ({ ...prev, panNumber: e.target.value }))}
                placeholder="ABCDE1234F"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              value={formData.address}
              onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
              placeholder="Enter your complete address"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="aadhar">Aadhar Number</Label>
              <Input
                id="aadhar"
                value={formData.aadharNumber}
                onChange={(e) => setFormData((prev) => ({ ...prev, aadharNumber: e.target.value }))}
                placeholder="1234-5678-9012"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="experience">Experience (Years)</Label>
              <Input
                id="experience"
                type="number"
                value={formData.experienceYears}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, experienceYears: Number.parseInt(e.target.value) || 0 }))
                }
                placeholder="5"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="industry">Industry Type</Label>
              <Select
                value={formData.industryType}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, industryType: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="IT Services">IT Services</SelectItem>
                  <SelectItem value="Finance">Finance</SelectItem>
                  <SelectItem value="Healthcare">Healthcare</SelectItem>
                  <SelectItem value="Education">Education</SelectItem>
                  <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="income">Monthly Income Range</Label>
              <Select
                value={formData.monthlyIncomeRange}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, monthlyIncomeRange: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="25K-50K">₹25K - ₹50K</SelectItem>
                  <SelectItem value="50K-75K">₹50K - ₹75K</SelectItem>
                  <SelectItem value="75K-1L">₹75K - ₹1L</SelectItem>
                  <SelectItem value="1L+">₹1L+</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button type="submit" className="w-full">
            Save Information
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

export default function KYCPage() {
  const { user } = useAuth()
  const { documents, getDocumentStatus } = useKYC()
  const router = useRouter()

  // Calculate completion progress
  const requiredDocs = documentTypes.filter((doc) => doc.required)
  const completedDocs = requiredDocs.filter((doc) => getDocumentStatus(doc.type) === "verified")
  const progress = (completedDocs.length / requiredDocs.length) * 100

  const allRequiredDocsVerified = requiredDocs.every((doc) => getDocumentStatus(doc.type) === "verified")

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">KYC Verification</h1>
                <p className="text-gray-600">Complete your verification to start lending or borrowing</p>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          {/* Progress Section */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle>Verification Progress</CardTitle>
                  <CardDescription>
                    {completedDocs.length} of {requiredDocs.length} required documents verified
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
              {allRequiredDocsVerified && (
                <Alert className="mt-4 border-green-200 bg-green-50">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    Congratulations! Your KYC verification is complete. You can now access all platform features.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Personal Details Form */}
            <div>
              <PersonalDetailsForm />
            </div>

            {/* Document Upload Section */}
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900">Document Upload</h2>
              {documentTypes.map((doc) => (
                <DocumentUploadCard
                  key={doc.type}
                  documentType={doc.type}
                  label={doc.label}
                  description={doc.description}
                  icon={doc.icon}
                  required={doc.required}
                />
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex justify-center">
            {allRequiredDocsVerified ? (
              <Button size="lg" onClick={() => router.push("/dashboard")} className="bg-green-600 hover:bg-green-700">
                <CheckCircle className="w-5 h-5 mr-2" />
                Continue to Dashboard
              </Button>
            ) : (
              <Button variant="outline" disabled>
                Complete verification to continue
              </Button>
            )}
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
