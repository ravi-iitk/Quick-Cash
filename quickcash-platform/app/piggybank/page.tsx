"use client"

import type React from "react"

import { useState } from "react"
import { usePiggybank } from "@/lib/piggybank-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { PiggyBank, Plus, ArrowUpCircle, ArrowDownCircle, Lightbulb, Coins } from "lucide-react"

export default function PiggybankPage() {
  const {
    accounts,
    goals,
    transactions,
    autoSaveRules,
    insights,
    createGoal,
    deposit,
    withdraw,
    createAutoSaveRule,
    toggleAutoSaveRule,
    getTotalSavings,
    getGoalProgress,
    markInsightAsRead,
    loading,
  } = usePiggybank()

  const [showDepositDialog, setShowDepositDialog] = useState(false)
  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false)
  const [showGoalDialog, setShowGoalDialog] = useState(false)
  const [showAutoSaveDialog, setShowAutoSaveDialog] = useState(false)

  const [depositForm, setDepositForm] = useState({
    piggybankId: accounts[0]?.id || "",
    amount: "",
    description: "",
    goalId: "",
  })

  const [withdrawForm, setWithdrawForm] = useState({
    piggybankId: accounts[0]?.id || "",
    amount: "",
    description: "",
    purpose: "" as "loan_payment" | "emi_payment" | "",
  })

  const [goalForm, setGoalForm] = useState({
    piggybankId: accounts[0]?.id || "",
    title: "",
    description: "",
    targetAmount: "",
    targetDate: "",
    category: "other" as const,
    priority: "medium" as const,
    status: "active" as const,
    userId: "current-user",
  })

  const [autoSaveForm, setAutoSaveForm] = useState({
    piggybankId: accounts[0]?.id || "",
    type: "round_up" as const,
    isActive: true,
    userId: "current-user",
    settings: {
      percentage: 10,
      fixedAmount: 100,
      frequency: "monthly" as const,
      roundUpMultiple: 10,
    },
  })

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault()
    await deposit(
      depositForm.piggybankId,
      Number.parseFloat(depositForm.amount),
      depositForm.description,
      depositForm.goalId || undefined,
    )
    setDepositForm({ piggybankId: accounts[0]?.id || "", amount: "", description: "", goalId: "" })
    setShowDepositDialog(false)
  }

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault()
    await withdraw(
      withdrawForm.piggybankId,
      Number.parseFloat(withdrawForm.amount),
      withdrawForm.description,
      withdrawForm.purpose || undefined,
    )
    setWithdrawForm({ piggybankId: accounts[0]?.id || "", amount: "", description: "", purpose: "" })
    setShowWithdrawDialog(false)
  }

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault()
    await createGoal({
      ...goalForm,
      targetAmount: Number.parseFloat(goalForm.targetAmount),
      targetDate: new Date(goalForm.targetDate),
    })
    setGoalForm({
      piggybankId: accounts[0]?.id || "",
      title: "",
      description: "",
      targetAmount: "",
      targetDate: "",
      category: "other",
      priority: "medium",
      status: "active",
      userId: "current-user",
    })
    setShowGoalDialog(false)
  }

  const handleCreateAutoSave = async (e: React.FormEvent) => {
    e.preventDefault()
    await createAutoSaveRule(autoSaveForm)
    setShowAutoSaveDialog(false)
  }

  const totalSavings = getTotalSavings()
  const activeGoals = goals.filter((g) => g.status === "active")
  const completedGoals = goals.filter((g) => g.status === "completed")

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <PiggyBank className="w-8 h-8 text-pink-600" />
            Digital Piggybank
          </h1>
          <p className="text-muted-foreground">Save money and achieve your financial goals</p>
        </div>

        <div className="flex gap-2">
          <Dialog open={showDepositDialog} onOpenChange={setShowDepositDialog}>
            <DialogTrigger asChild>
              <Button>
                <ArrowUpCircle className="w-4 h-4 mr-2" />
                Deposit
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Money to Piggybank</DialogTitle>
                <DialogDescription>Deposit money to your savings account</DialogDescription>
              </DialogHeader>

              <form onSubmit={handleDeposit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (₹)</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={depositForm.amount}
                    onChange={(e) => setDepositForm((prev) => ({ ...prev, amount: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    value={depositForm.description}
                    onChange={(e) => setDepositForm((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="e.g., Monthly savings"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="goal">Allocate to Goal (Optional)</Label>
                  <Select
                    value={depositForm.goalId}
                    onValueChange={(value) => setDepositForm((prev) => ({ ...prev, goalId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a goal" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No specific goal</SelectItem>
                      {activeGoals.map((goal) => (
                        <SelectItem key={goal.id} value={goal.id}>
                          {goal.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Adding Money..." : "Deposit Money"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={showWithdrawDialog} onOpenChange={setShowWithdrawDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <ArrowDownCircle className="w-4 h-4 mr-2" />
                Withdraw
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Withdraw Money</DialogTitle>
                <DialogDescription>Use your savings for loans, EMIs, or other purposes</DialogDescription>
              </DialogHeader>

              <form onSubmit={handleWithdraw} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="withdrawAmount">Amount (₹)</Label>
                  <Input
                    id="withdrawAmount"
                    type="number"
                    value={withdrawForm.amount}
                    onChange={(e) => setWithdrawForm((prev) => ({ ...prev, amount: e.target.value }))}
                    max={accounts[0]?.balance || 0}
                    required
                  />
                  <p className="text-sm text-muted-foreground">
                    Available: ₹{accounts[0]?.balance?.toLocaleString() || 0}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="purpose">Purpose</Label>
                  <Select
                    value={withdrawForm.purpose}
                    onValueChange={(value: any) => setWithdrawForm((prev) => ({ ...prev, purpose: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select purpose" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">General withdrawal</SelectItem>
                      <SelectItem value="loan_payment">Loan Payment</SelectItem>
                      <SelectItem value="emi_payment">EMI Payment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="withdrawDescription">Description</Label>
                  <Input
                    id="withdrawDescription"
                    value={withdrawForm.description}
                    onChange={(e) => setWithdrawForm((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="e.g., Emergency expense"
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Processing..." : "Withdraw Money"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Savings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">₹{totalSavings.toLocaleString()}</div>
            <p className="text-sm text-muted-foreground">Across all piggybanks</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Active Goals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeGoals.length}</div>
            <p className="text-sm text-muted-foreground">In progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Completed Goals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{completedGoals.length}</div>
            <p className="text-sm text-muted-foreground">Achieved</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{Math.floor(Math.random() * 5000) + 1000}</div>
            <p className="text-sm text-muted-foreground">Saved this month</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="goals" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="goals">Savings Goals</TabsTrigger>
          <TabsTrigger value="accounts">Piggybanks</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="goals" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Savings Goals</h3>
            <Dialog open={showGoalDialog} onOpenChange={setShowGoalDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  New Goal
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Savings Goal</DialogTitle>
                  <DialogDescription>Set a target and track your progress</DialogDescription>
                </DialogHeader>

                <form onSubmit={handleCreateGoal} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="goalTitle">Goal Title</Label>
                    <Input
                      id="goalTitle"
                      value={goalForm.title}
                      onChange={(e) => setGoalForm((prev) => ({ ...prev, title: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="goalDescription">Description (Optional)</Label>
                    <Textarea
                      id="goalDescription"
                      value={goalForm.description}
                      onChange={(e) => setGoalForm((prev) => ({ ...prev, description: e.target.value }))}
                      rows={2}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="targetAmount">Target Amount (₹)</Label>
                      <Input
                        id="targetAmount"
                        type="number"
                        value={goalForm.targetAmount}
                        onChange={(e) => setGoalForm((prev) => ({ ...prev, targetAmount: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="targetDate">Target Date</Label>
                      <Input
                        id="targetDate"
                        type="date"
                        value={goalForm.targetDate}
                        onChange={(e) => setGoalForm((prev) => ({ ...prev, targetDate: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={goalForm.category}
                        onValueChange={(value: any) => setGoalForm((prev) => ({ ...prev, category: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="emergency">Emergency Fund</SelectItem>
                          <SelectItem value="loan_payment">Loan Payment</SelectItem>
                          <SelectItem value="emi">EMI</SelectItem>
                          <SelectItem value="vacation">Vacation</SelectItem>
                          <SelectItem value="purchase">Purchase</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="priority">Priority</Label>
                      <Select
                        value={goalForm.priority}
                        onValueChange={(value: any) => setGoalForm((prev) => ({ ...prev, priority: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Creating Goal..." : "Create Goal"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {goals.map((goal) => (
              <Card key={goal.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{goal.title}</CardTitle>
                      <CardDescription>{goal.description}</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          goal.priority === "high"
                            ? "destructive"
                            : goal.priority === "medium"
                              ? "default"
                              : "secondary"
                        }
                      >
                        {goal.priority} priority
                      </Badge>
                      <Badge variant={goal.status === "completed" ? "default" : "outline"}>{goal.status}</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Progress</span>
                        <span>
                          ₹{goal.currentAmount.toLocaleString()} / ₹{goal.targetAmount.toLocaleString()}
                        </span>
                      </div>
                      <Progress value={getGoalProgress(goal.id)} className="h-2" />
                      <div className="flex justify-between text-xs text-muted-foreground mt-1">
                        <span>{Math.round(getGoalProgress(goal.id))}% complete</span>
                        <span>Target: {goal.targetDate.toLocaleDateString()}</span>
                      </div>
                    </div>

                    {goal.status === "active" && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setDepositForm((prev) => ({ ...prev, goalId: goal.id }))
                            setShowDepositDialog(true)
                          }}
                        >
                          <Coins className="w-4 h-4 mr-1" />
                          Add Money
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="accounts" className="space-y-6">
          <div className="grid gap-4">
            {accounts.map((account) => (
              <Card key={account.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <PiggyBank className="w-5 h-5 text-pink-600" />
                        {account.name}
                      </CardTitle>
                      <CardDescription>
                        Created {account.createdAt.toLocaleDateString()}
                        {account.lastDepositAt && ` • Last deposit ${account.lastDepositAt.toLocaleDateString()}`}
                      </CardDescription>
                    </div>
                    <Badge variant={account.isActive ? "default" : "secondary"}>
                      {account.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Current Balance</p>
                      <p className="text-2xl font-bold text-green-600">₹{account.balance.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Saved</p>
                      <p className="text-2xl font-bold">₹{account.totalSaved.toLocaleString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-6">
          <h3 className="text-xl font-semibold">Recent Transactions</h3>

          {transactions.length > 0 ? (
            <div className="space-y-3">
              {transactions.slice(0, 10).map((transaction) => (
                <Card key={transaction.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {transaction.type === "deposit" ? (
                          <ArrowUpCircle className="w-5 h-5 text-green-500" />
                        ) : (
                          <ArrowDownCircle className="w-5 h-5 text-red-500" />
                        )}
                        <div>
                          <p className="font-medium">{transaction.description}</p>
                          <p className="text-sm text-muted-foreground">
                            {transaction.date.toLocaleDateString()} • {transaction.source}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p
                          className={`font-semibold ${transaction.type === "deposit" ? "text-green-600" : "text-red-600"}`}
                        >
                          {transaction.type === "deposit" ? "+" : "-"}₹{transaction.amount.toLocaleString()}
                        </p>
                        <Badge variant="outline" className="text-xs">
                          {transaction.type.replace("_", " ")}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Coins className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Transactions Yet</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Start saving money to see your transaction history here.
                </p>
                <Button onClick={() => setShowDepositDialog(true)}>
                  <ArrowUpCircle className="w-4 h-4 mr-2" />
                  Make First Deposit
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <h3 className="text-xl font-semibold">Savings Insights</h3>

          <div className="space-y-4">
            {insights.map((insight) => (
              <Card key={insight.id} className={!insight.isRead ? "ring-2 ring-blue-200" : ""}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <Lightbulb className="w-5 h-5 text-yellow-500 mt-0.5" />
                      <div>
                        <h4 className="font-medium">{insight.title}</h4>
                        <p className="text-sm text-muted-foreground mt-1">{insight.message}</p>
                        <p className="text-xs text-muted-foreground mt-2">{insight.createdAt.toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          insight.priority === "high"
                            ? "destructive"
                            : insight.priority === "medium"
                              ? "default"
                              : "secondary"
                        }
                      >
                        {insight.priority}
                      </Badge>
                      {!insight.isRead && (
                        <Button size="sm" variant="ghost" onClick={() => markInsightAsRead(insight.id)}>
                          Mark Read
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
