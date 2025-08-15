"use client"

import type React from "react"

import { useState } from "react"
import { useBank } from "@/lib/bank-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Trash2, Plus, CreditCard, Shield, CheckCircle, AlertCircle } from "lucide-react"

export default function BankAccountsPage() {
  const { accounts, addAccount, verifyAccount, setPrimaryAccount, removeAccount, loading } = useBank()
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [formData, setFormData] = useState({
    accountNumber: "",
    ifscCode: "",
    bankName: "",
    accountHolderName: "",
    accountType: "savings" as const,
    userId: "current-user", // In real app, get from auth context
  })

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    await addAccount(formData)
    setFormData({
      accountNumber: "",
      ifscCode: "",
      bankName: "",
      accountHolderName: "",
      accountType: "savings",
      userId: "current-user",
    })
    setShowAddDialog(false)
  }

  const handleVerifyAccount = async (accountId: string) => {
    await verifyAccount(accountId, "penny_drop")
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Bank Accounts</h1>
          <p className="text-muted-foreground">Manage your linked bank accounts for seamless transactions</p>
        </div>

        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Account
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Bank Account</DialogTitle>
              <DialogDescription>Link a new bank account for lending and borrowing transactions</DialogDescription>
            </DialogHeader>

            <form onSubmit={handleAddAccount} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="accountHolderName">Account Holder Name</Label>
                <Input
                  id="accountHolderName"
                  value={formData.accountHolderName}
                  onChange={(e) => setFormData((prev) => ({ ...prev, accountHolderName: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bankName">Bank Name</Label>
                <Input
                  id="bankName"
                  value={formData.bankName}
                  onChange={(e) => setFormData((prev) => ({ ...prev, bankName: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="accountNumber">Account Number</Label>
                <Input
                  id="accountNumber"
                  value={formData.accountNumber}
                  onChange={(e) => setFormData((prev) => ({ ...prev, accountNumber: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ifscCode">IFSC Code</Label>
                <Input
                  id="ifscCode"
                  value={formData.ifscCode}
                  onChange={(e) => setFormData((prev) => ({ ...prev, ifscCode: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="accountType">Account Type</Label>
                <Select
                  value={formData.accountType}
                  onValueChange={(value: "savings" | "current") =>
                    setFormData((prev) => ({ ...prev, accountType: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="savings">Savings</SelectItem>
                    <SelectItem value="current">Current</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Adding Account..." : "Add Account"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {accounts.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <CreditCard className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Bank Accounts</h3>
              <p className="text-muted-foreground text-center mb-4">
                Add your first bank account to start lending and borrowing money securely
              </p>
              <Button onClick={() => setShowAddDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Account
              </Button>
            </CardContent>
          </Card>
        ) : (
          accounts.map((account) => (
            <Card key={account.id} className={account.isPrimary ? "ring-2 ring-primary" : ""}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {account.bankName}
                      {account.isPrimary && <Badge variant="secondary">Primary</Badge>}
                      {account.isVerified ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-yellow-500" />
                      )}
                    </CardTitle>
                    <CardDescription>
                      {account.accountHolderName} • {account.accountType.toUpperCase()}
                    </CardDescription>
                  </div>

                  <div className="flex gap-2">
                    {!account.isVerified && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleVerifyAccount(account.id)}
                        disabled={loading}
                      >
                        <Shield className="w-4 h-4 mr-1" />
                        Verify
                      </Button>
                    )}

                    {!account.isPrimary && account.isVerified && (
                      <Button size="sm" variant="outline" onClick={() => setPrimaryAccount(account.id)}>
                        Set Primary
                      </Button>
                    )}

                    <Button size="sm" variant="outline" onClick={() => removeAccount(account.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Account Number</p>
                    <p className="font-mono">****{account.accountNumber.slice(-4)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">IFSC Code</p>
                    <p className="font-mono">{account.ifscCode}</p>
                  </div>
                  {account.balance && (
                    <div>
                      <p className="text-muted-foreground">Available Balance</p>
                      <p className="font-semibold">₹{account.balance.toLocaleString()}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <Badge variant={account.isVerified ? "default" : "secondary"}>
                      {account.isVerified ? "Verified" : "Pending Verification"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
