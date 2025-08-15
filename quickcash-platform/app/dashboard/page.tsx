"use client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Shield,
  Plus,
  Bell,
  Settings,
  LogOut,
  CheckCircle,
  Clock,
  AlertCircle,
  Calendar,
  User,
  Zap,
  CreditCard,
} from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useBank } from "@/lib/bank-context"
import { AuthGuard } from "@/components/auth-guard"
import { mockLoanRequests, mockLoanOffers } from "@/lib/mock-data"
import Link from "next/link"

function DashboardHeader() {
  const { user, logout } = useAuth()

  return (
    <header className="border-b bg-white">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">QuickCash</h1>
            </div>
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              <Shield className="w-3 h-3 mr-1" />
              KYC Verified
            </Badge>
          </div>

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm">
              <Bell className="w-4 h-4" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="bg-blue-100 text-blue-600">
                      {user?.personalDetails.name?.charAt(0) || user?.email.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden md:block">{user?.personalDetails.name || user?.email}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem>
                  <User className="w-4 h-4 mr-2" />
                  Profile
                </DropdownMenuItem>
                <Link href="/bank-accounts">
                  <DropdownMenuItem>
                    <CreditCard className="w-4 h-4 mr-2" />
                    Bank Accounts
                  </DropdownMenuItem>
                </Link>
                <Link href="/privacy">
                  <DropdownMenuItem>
                    <Shield className="w-4 h-4 mr-2" />
                    Privacy Settings
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuItem>
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-red-600">
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  )
}

function StatsCards() {
  const { user } = useAuth()
  const { accounts } = useBank()

  // Calculate stats from mock data
  const userLoanRequests = mockLoanRequests.filter((loan) => loan.borrowerId === user?.id)
  const userLoanOffers = mockLoanOffers.filter((offer) => offer.lenderId === user?.id)
  const activeBorrowings = userLoanRequests.filter((loan) => loan.status === "active").length
  const totalBorrowed = userLoanRequests
    .filter((loan) => loan.status === "funded")
    .reduce((sum, loan) => sum + loan.amount, 0)
  const totalLent = userLoanOffers.reduce((sum, offer) => sum + offer.maxAmount, 0)

  const totalBalance = accounts.filter((acc) => acc.isVerified).reduce((sum, acc) => sum + (acc.balance || 0), 0)

  return (
    <div className="grid md:grid-cols-4 gap-6 mb-8">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">CIBIL Score</CardTitle>
          <TrendingUp className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">{user?.cibilScore || "N/A"}</div>
          <p className="text-xs text-muted-foreground">Excellent credit rating</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Bank Balance</CardTitle>
          <CreditCard className="h-4 w-4 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">₹{totalBalance.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">
            {accounts.filter((acc) => acc.isVerified).length} verified accounts
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Borrowed</CardTitle>
          <TrendingDown className="h-4 w-4 text-orange-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">₹{totalBorrowed.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">Lifetime borrowings</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Available to Lend</CardTitle>
          <Wallet className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">₹{totalLent.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">Current lending capacity</p>
        </CardContent>
      </Card>
    </div>
  )
}

function QuickActions() {
  const { accounts } = useBank()
  const hasVerifiedAccount = accounts.some((acc) => acc.isVerified)

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>Get started with lending or borrowing</CardDescription>
      </CardHeader>
      <CardContent>
        {!hasVerifiedAccount && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center gap-2 text-yellow-800">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Link a bank account to start lending or borrowing</span>
            </div>
            <Link href="/bank-accounts">
              <Button size="sm" variant="outline" className="mt-2 bg-transparent">
                <CreditCard className="w-4 h-4 mr-2" />
                Add Bank Account
              </Button>
            </Link>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          <Link href="/marketplace?tab=borrow">
            <Button className="w-full h-16 bg-blue-600 hover:bg-blue-700" disabled={!hasVerifiedAccount}>
              <div className="flex flex-col items-center gap-2">
                <TrendingDown className="w-5 h-5" />
                <span>Request a Loan</span>
              </div>
            </Button>
          </Link>
          <Link href="/marketplace?tab=lend">
            <Button variant="outline" className="w-full h-16 bg-transparent" disabled={!hasVerifiedAccount}>
              <div className="flex flex-col items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                <span>Offer to Lend</span>
              </div>
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

function LoanRequestCard({ loan }: { loan: any }) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge className="bg-blue-100 text-blue-800">
            <Clock className="w-3 h-3 mr-1" />
            Active
          </Badge>
        )
      case "funded":
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Funded
          </Badge>
        )
      case "repaid":
        return (
          <Badge className="bg-gray-100 text-gray-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Repaid
          </Badge>
        )
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">₹{loan.amount.toLocaleString()}</CardTitle>
            <CardDescription>{loan.purpose}</CardDescription>
          </div>
          {getStatusBadge(loan.status)}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Interest Rate</span>
            <p className="font-medium">{loan.interestRate}% per annum</p>
          </div>
          <div>
            <span className="text-gray-500">Duration</span>
            <p className="font-medium">{loan.duration} months</p>
          </div>
          <div>
            <span className="text-gray-500">Created</span>
            <p className="font-medium">{loan.createdAt.toLocaleDateString()}</p>
          </div>
          {loan.fundedAt && (
            <div>
              <span className="text-gray-500">Funded</span>
              <p className="font-medium">{loan.fundedAt.toLocaleDateString()}</p>
            </div>
          )}
        </div>
        {loan.status === "active" && (
          <div className="mt-4 flex gap-2">
            <Button size="sm" variant="outline">
              Edit Request
            </Button>
            <Button size="sm" variant="ghost" className="text-red-600">
              Cancel
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function LoanOfferCard({ offer }: { offer: any }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">₹{offer.maxAmount.toLocaleString()}</CardTitle>
            <CardDescription>Maximum lending amount</CardDescription>
          </div>
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Active
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Min Interest Rate</span>
            <p className="font-medium">{offer.minInterestRate}% per annum</p>
          </div>
          <div>
            <span className="text-gray-500">Max Duration</span>
            <p className="font-medium">{offer.maxDuration} months</p>
          </div>
          <div>
            <span className="text-gray-500">Created</span>
            <p className="font-medium">{offer.createdAt.toLocaleDateString()}</p>
          </div>
          <div>
            <span className="text-gray-500">Status</span>
            <p className="font-medium text-green-600">Available</p>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <Button size="sm" variant="outline">
            Edit Offer
          </Button>
          <Button size="sm" variant="ghost">
            Pause
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()

  // Filter data for current user
  const userLoanRequests = mockLoanRequests.filter((loan) => loan.borrowerId === user?.id)
  const userLoanOffers = mockLoanOffers.filter((offer) => offer.lenderId === user?.id)

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        <DashboardHeader />

        <main className="container mx-auto px-4 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back, {user?.personalDetails.name || "User"}!
            </h2>
            <p className="text-gray-600">Here's what's happening with your QuickCash account today.</p>
          </div>

          {/* Stats Cards */}
          <StatsCards />

          {/* Quick Actions */}
          <QuickActions />

          {/* Main Content Tabs */}
          <Tabs defaultValue="borrowings" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="borrowings">My Borrowings</TabsTrigger>
              <TabsTrigger value="lendings">My Lendings</TabsTrigger>
              <TabsTrigger value="activity">Recent Activity</TabsTrigger>
            </TabsList>

            <TabsContent value="borrowings" className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Loan Requests</h3>
                <Link href="/marketplace?tab=borrow">
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    New Request
                  </Button>
                </Link>
              </div>

              {userLoanRequests.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {userLoanRequests.map((loan) => (
                    <LoanRequestCard key={loan.id} loan={loan} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <AlertCircle className="w-12 h-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No loan requests yet</h3>
                    <p className="text-gray-600 text-center mb-4">
                      Create your first loan request to get started with borrowing.
                    </p>
                    <Link href="/marketplace?tab=borrow">
                      <Button>Create Loan Request</Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="lendings" className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Lending Offers</h3>
                <Link href="/marketplace?tab=lend">
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    New Offer
                  </Button>
                </Link>
              </div>

              {userLoanOffers.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {userLoanOffers.map((offer) => (
                    <LoanOfferCard key={offer.id} offer={offer} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <Wallet className="w-12 h-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No lending offers yet</h3>
                    <p className="text-gray-600 text-center mb-4">
                      Create your first lending offer to start earning interest.
                    </p>
                    <Link href="/marketplace?tab=lend">
                      <Button>Create Lending Offer</Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="activity" className="space-y-6">
              <h3 className="text-xl font-semibold">Recent Activity</h3>
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Calendar className="w-12 h-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No recent activity</h3>
                  <p className="text-gray-600 text-center">Your transaction history and activity will appear here.</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </AuthGuard>
  )
}
