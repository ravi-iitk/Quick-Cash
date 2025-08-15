"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  ArrowLeft,
  Search,
  Filter,
  TrendingUp,
  TrendingDown,
  Shield,
  Clock,
  CheckCircle,
  Building,
  UserIcon,
  Zap,
  Plus,
  Star,
} from "lucide-react"
import { AuthGuard } from "@/components/auth-guard"
import { mockLoanRequests, mockLoanOffers, mockUsers } from "@/lib/mock-data"
import type { LoanRequest, LoanOffer } from "@/lib/types"
import Link from "next/link"

function MarketplaceHeader() {
  return (
    <header className="border-b bg-white">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Marketplace</h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input placeholder="Search loans..." className="pl-10 w-64" />
            </div>
            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              Filters
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}

function BorrowerProfileCard({ userId }: { userId: string }) {
  const borrower = mockUsers.find((user) => user.id === userId)
  if (!borrower) return null

  return (
    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
        <UserIcon className="w-5 h-5 text-blue-600" />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium text-gray-900">Verified {borrower.employmentType}</span>
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            <Shield className="w-3 h-3 mr-1" />
            KYC Verified
          </Badge>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span>CIBIL: {borrower.publicProfile.cibilScoreRange}</span>
          <span>{borrower.publicProfile.experienceYears}+ years exp</span>
          <span>{borrower.publicProfile.industryType}</span>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <Star className="w-4 h-4 text-yellow-500 fill-current" />
        <span className="text-sm font-medium">4.8</span>
      </div>
    </div>
  )
}

function LenderProfileCard({ userId }: { userId: string }) {
  const lender = mockUsers.find((user) => user.id === userId)
  if (!lender) return null

  return (
    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
        <Building className="w-5 h-5 text-green-600" />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium text-gray-900">Verified {lender.employmentType}</span>
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            <Shield className="w-3 h-3 mr-1" />
            KYC Verified
          </Badge>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span>CIBIL: {lender.publicProfile.cibilScoreRange}</span>
          <span>{lender.publicProfile.experienceYears}+ years exp</span>
          <span>{lender.publicProfile.industryType}</span>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <Star className="w-4 h-4 text-yellow-500 fill-current" />
        <span className="text-sm font-medium">4.9</span>
      </div>
    </div>
  )
}

function LoanRequestCard({ loan }: { loan: LoanRequest }) {
  const [showInterest, setShowInterest] = useState(false)

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl text-blue-600">₹{loan.amount.toLocaleString()}</CardTitle>
            <CardDescription className="text-base mt-1">{loan.purpose}</CardDescription>
          </div>
          <Badge className="bg-blue-100 text-blue-800">
            <Clock className="w-3 h-3 mr-1" />
            Active
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-sm text-gray-500">Interest Rate</span>
            <p className="font-semibold text-green-600">{loan.interestRate}% per annum</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Duration</span>
            <p className="font-semibold">{loan.duration} months</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Posted</span>
            <p className="font-semibold">{loan.createdAt.toLocaleDateString()}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">EMI</span>
            <p className="font-semibold">
              ₹{Math.round((loan.amount * (1 + loan.interestRate / 100)) / loan.duration).toLocaleString()}
            </p>
          </div>
        </div>

        <BorrowerProfileCard userId={loan.borrowerId} />

        <div className="flex gap-2">
          <Dialog open={showInterest} onOpenChange={setShowInterest}>
            <DialogTrigger asChild>
              <Button className="flex-1 bg-blue-600 hover:bg-blue-700">
                <TrendingUp className="w-4 h-4 mr-2" />
                Show Interest
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Express Interest</DialogTitle>
                <DialogDescription>Send a lending proposal for this loan request</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Your Interest Rate Offer (%)</Label>
                  <Input type="number" placeholder={loan.interestRate.toString()} />
                </div>
                <div>
                  <Label>Message to Borrower</Label>
                  <Textarea placeholder="Introduce yourself and explain your lending terms..." />
                </div>
                <div className="flex gap-2">
                  <Button className="flex-1" onClick={() => setShowInterest(false)}>
                    Send Proposal
                  </Button>
                  <Button variant="outline" onClick={() => setShowInterest(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Button variant="outline">View Details</Button>
        </div>
      </CardContent>
    </Card>
  )
}

function LoanOfferCard({ offer }: { offer: LoanOffer }) {
  const [showRequest, setShowRequest] = useState(false)

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl text-green-600">₹{offer.maxAmount.toLocaleString()}</CardTitle>
            <CardDescription className="text-base mt-1">Available for lending</CardDescription>
          </div>
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Available
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-sm text-gray-500">Min Interest Rate</span>
            <p className="font-semibold text-green-600">{offer.minInterestRate}% per annum</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Max Duration</span>
            <p className="font-semibold">{offer.maxDuration} months</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Posted</span>
            <p className="font-semibold">{offer.createdAt.toLocaleDateString()}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Flexible Terms</span>
            <p className="font-semibold text-blue-600">Negotiable</p>
          </div>
        </div>

        <LenderProfileCard userId={offer.lenderId} />

        <div className="flex gap-2">
          <Dialog open={showRequest} onOpenChange={setShowRequest}>
            <DialogTrigger asChild>
              <Button className="flex-1 bg-green-600 hover:bg-green-700">
                <TrendingDown className="w-4 h-4 mr-2" />
                Request Loan
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request Loan</DialogTitle>
                <DialogDescription>Send a borrowing request to this lender</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Loan Amount (₹)</Label>
                  <Input type="number" placeholder="50000" max={offer.maxAmount} />
                </div>
                <div>
                  <Label>Purpose</Label>
                  <Input placeholder="Medical emergency, home renovation, etc." />
                </div>
                <div>
                  <Label>Preferred Duration (months)</Label>
                  <Input type="number" placeholder="12" max={offer.maxDuration} />
                </div>
                <div>
                  <Label>Message to Lender</Label>
                  <Textarea placeholder="Explain your loan purpose and repayment plan..." />
                </div>
                <div className="flex gap-2">
                  <Button className="flex-1" onClick={() => setShowRequest(false)}>
                    Send Request
                  </Button>
                  <Button variant="outline" onClick={() => setShowRequest(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Button variant="outline">View Details</Button>
        </div>
      </CardContent>
    </Card>
  )
}

function CreateLoanRequestDialog() {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          Request Loan
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create Loan Request</DialogTitle>
          <DialogDescription>Post your loan requirement to connect with verified lenders</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Loan Amount (₹)</Label>
            <Input type="number" placeholder="50000" />
          </div>
          <div>
            <Label>Purpose</Label>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Select purpose" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="medical">Medical Emergency</SelectItem>
                <SelectItem value="education">Education</SelectItem>
                <SelectItem value="home">Home Renovation</SelectItem>
                <SelectItem value="business">Business</SelectItem>
                <SelectItem value="personal">Personal</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Expected Interest Rate (%)</Label>
            <Input type="number" placeholder="12" />
          </div>
          <div>
            <Label>Duration (months)</Label>
            <Input type="number" placeholder="12" />
          </div>
          <div>
            <Label>Additional Details</Label>
            <Textarea placeholder="Provide more context about your loan requirement..." />
          </div>
          <div className="flex gap-2">
            <Button className="flex-1" onClick={() => setOpen(false)}>
              Post Request
            </Button>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function CreateLendingOfferDialog() {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Plus className="w-4 h-4 mr-2" />
          Offer to Lend
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create Lending Offer</DialogTitle>
          <DialogDescription>Set your lending terms to connect with verified borrowers</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Maximum Amount (₹)</Label>
            <Input type="number" placeholder="100000" />
          </div>
          <div>
            <Label>Minimum Interest Rate (%)</Label>
            <Input type="number" placeholder="8" />
          </div>
          <div>
            <Label>Maximum Duration (months)</Label>
            <Input type="number" placeholder="24" />
          </div>
          <div>
            <Label>Preferred Borrower Profile</Label>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Select preference" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Verified User</SelectItem>
                <SelectItem value="salaried">Salaried Employees Only</SelectItem>
                <SelectItem value="business">Business Owners Only</SelectItem>
                <SelectItem value="high-cibil">High CIBIL Score (750+)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Additional Terms</Label>
            <Textarea placeholder="Specify any additional lending conditions..." />
          </div>
          <div className="flex gap-2">
            <Button className="flex-1" onClick={() => setOpen(false)}>
              Post Offer
            </Button>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function MarketplacePage() {
  const searchParams = useSearchParams()
  const defaultTab = searchParams.get("tab") || "browse"

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        <MarketplaceHeader />

        <main className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Lending Marketplace</h2>
            <p className="text-gray-600">Connect with verified users for secure lending and borrowing</p>
          </div>

          <Tabs defaultValue={defaultTab} className="space-y-6">
            <div className="flex items-center justify-between">
              <TabsList className="grid w-full max-w-md grid-cols-3">
                <TabsTrigger value="browse">Browse</TabsTrigger>
                <TabsTrigger value="borrow">Borrow</TabsTrigger>
                <TabsTrigger value="lend">Lend</TabsTrigger>
              </TabsList>

              <div className="flex gap-2">
                <CreateLoanRequestDialog />
                <CreateLendingOfferDialog />
              </div>
            </div>

            <TabsContent value="browse" className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <TrendingDown className="w-5 h-5 text-blue-600" />
                    Active Loan Requests
                  </h3>
                  <div className="space-y-4">
                    {mockLoanRequests
                      .filter((loan) => loan.status === "active")
                      .map((loan) => (
                        <LoanRequestCard key={loan.id} loan={loan} />
                      ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    Available Lending Offers
                  </h3>
                  <div className="space-y-4">
                    {mockLoanOffers
                      .filter((offer) => offer.status === "active")
                      .map((offer) => (
                        <LoanOfferCard key={offer.id} offer={offer} />
                      ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="borrow" className="space-y-6">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Find the Perfect Lender</h3>
                <p className="text-gray-600">Browse available lending offers or create your loan request</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {mockLoanOffers
                  .filter((offer) => offer.status === "active")
                  .map((offer) => (
                    <LoanOfferCard key={offer.id} offer={offer} />
                  ))}
              </div>
            </TabsContent>

            <TabsContent value="lend" className="space-y-6">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Discover Borrowing Opportunities</h3>
                <p className="text-gray-600">Browse loan requests from verified borrowers</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {mockLoanRequests
                  .filter((loan) => loan.status === "active")
                  .map((loan) => (
                    <LoanRequestCard key={loan.id} loan={loan} />
                  ))}
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </AuthGuard>
  )
}
