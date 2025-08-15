"use client"

import type React from "react"

import { useState } from "react"
import { useCibil } from "@/lib/cibil-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Mail,
  Bell,
  AlertCircle,
  CheckCircle,
  Target,
  Calendar,
  Send,
  Eye,
} from "lucide-react"

export default function CibilMonitoringPage() {
  const {
    scoreHistory,
    alerts,
    emailReports,
    insights,
    currentScore,
    scoreChange,
    sendMonthlyReport,
    markAlertAsRead,
    getScoreTrend,
    loading,
  } = useCibil()

  const [emailAddress, setEmailAddress] = useState("")
  const [showEmailDialog, setShowEmailDialog] = useState(false)

  const handleSendReport = async (e: React.FormEvent) => {
    e.preventDefault()
    await sendMonthlyReport(emailAddress)
    setEmailAddress("")
    setShowEmailDialog(false)
  }

  const getTrendIcon = () => {
    const trend = getScoreTrend()
    switch (trend) {
      case "improving":
        return <TrendingUp className="w-5 h-5 text-green-500" />
      case "declining":
        return <TrendingDown className="w-5 h-5 text-red-500" />
      default:
        return <Minus className="w-5 h-5 text-gray-500" />
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 750) return "text-green-600"
    if (score >= 650) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreLabel = (score: number) => {
    if (score >= 750) return "Excellent"
    if (score >= 700) return "Good"
    if (score >= 650) return "Fair"
    return "Poor"
  }

  // Prepare chart data
  const chartData = scoreHistory.map((entry) => ({
    date: entry.date.toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
    score: entry.score,
    fullDate: entry.date,
  }))

  // Factor impact data for bar chart
  const factorData =
    scoreHistory.length > 0
      ? scoreHistory[scoreHistory.length - 1].factors.map((factor) => ({
          name: factor.category.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase()),
          weight: factor.weight,
          impact: factor.impact,
        }))
      : []

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">CIBIL Score Monitoring</h1>
          <p className="text-muted-foreground">Track your credit score and get personalized insights</p>
        </div>

        <Dialog open={showEmailDialog} onOpenChange={setShowEmailDialog}>
          <DialogTrigger asChild>
            <Button>
              <Mail className="w-4 h-4 mr-2" />
              Send Report
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send Monthly CIBIL Report</DialogTitle>
              <DialogDescription>Get your detailed CIBIL score report delivered to your email</DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSendReport} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                  placeholder="your@email.com"
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Sending Report..." : "Send Monthly Report"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Score Overview */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Current CIBIL Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className={`text-3xl font-bold ${getScoreColor(currentScore || 0)}`}>{currentScore || "N/A"}</div>
                <p className="text-sm text-muted-foreground">
                  {currentScore ? getScoreLabel(currentScore) : "No data"}
                </p>
              </div>
              {getTrendIcon()}
            </div>
            {currentScore && <Progress value={(currentScore / 900) * 100} className="mt-3" />}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Score Change</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {scoreChange !== null ? (
                <>
                  <div
                    className={`text-2xl font-bold ${scoreChange > 0 ? "text-green-600" : scoreChange < 0 ? "text-red-600" : "text-gray-600"}`}
                  >
                    {scoreChange > 0 ? "+" : ""}
                    {scoreChange}
                  </div>
                  {scoreChange > 0 ? (
                    <TrendingUp className="w-5 h-5 text-green-500" />
                  ) : scoreChange < 0 ? (
                    <TrendingDown className="w-5 h-5 text-red-500" />
                  ) : (
                    <Minus className="w-5 h-5 text-gray-500" />
                  )}
                </>
              ) : (
                <div className="text-2xl font-bold text-gray-600">N/A</div>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-1">From last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Score Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold capitalize">{getScoreTrend()}</div>
              {getTrendIcon()}
            </div>
            <p className="text-sm text-muted-foreground mt-1">3-month trend</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="history" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="history">Score History</TabsTrigger>
          <TabsTrigger value="factors">Score Factors</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
          <TabsTrigger value="reports">Email Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>CIBIL Score Trend</CardTitle>
              <CardDescription>Your credit score over the last few months</CardDescription>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={["dataMin - 20", "dataMax + 20"]} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#2563eb"
                      strokeWidth={3}
                      dot={{ fill: "#2563eb", strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No score history available</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Alerts */}
          {alerts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Recent Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {alerts.slice(0, 5).map((alert) => (
                    <div
                      key={alert.id}
                      className={`flex items-center justify-between p-3 rounded-lg border ${
                        alert.isRead ? "bg-gray-50" : "bg-blue-50 border-blue-200"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {alert.type === "score_increase" ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : alert.type === "score_decrease" ? (
                          <AlertCircle className="w-5 h-5 text-red-500" />
                        ) : (
                          <Mail className="w-5 h-5 text-blue-500" />
                        )}
                        <div>
                          <p className="font-medium">{alert.message}</p>
                          <p className="text-sm text-muted-foreground">{alert.createdAt.toLocaleDateString()}</p>
                        </div>
                      </div>
                      {!alert.isRead && (
                        <Button variant="ghost" size="sm" onClick={() => markAlertAsRead(alert.id)}>
                          <Eye className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="factors" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Score Factors</CardTitle>
              <CardDescription>Factors currently affecting your CIBIL score</CardDescription>
            </CardHeader>
            <CardContent>
              {factorData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={factorData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="weight" fill="#2563eb" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No factor data available</p>
                </div>
              )}
            </CardContent>
          </Card>

          {scoreHistory.length > 0 && (
            <div className="grid gap-4">
              {scoreHistory[scoreHistory.length - 1].factors.map((factor) => (
                <Card key={factor.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium capitalize">{factor.category.replace("_", " ")}</h4>
                        <p className="text-sm text-muted-foreground mt-1">{factor.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            factor.impact === "positive"
                              ? "default"
                              : factor.impact === "negative"
                                ? "destructive"
                                : "secondary"
                          }
                        >
                          {factor.impact}
                        </Badge>
                        <div className="text-right">
                          <div className="text-sm font-medium">Weight: {factor.weight}/10</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid gap-4">
            {insights.map((insight) => (
              <Card key={insight.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{insight.title}</CardTitle>
                      <CardDescription>{insight.category}</CardDescription>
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
                        {insight.priority} priority
                      </Badge>
                      {insight.actionable && (
                        <Badge variant="outline">
                          <Target className="w-3 h-3 mr-1" />
                          Actionable
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-3">{insight.description}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Estimated Impact:</span>
                    <Badge variant="outline" className="text-green-600">
                      {insight.estimatedImpact}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Email Reports History
              </CardTitle>
              <CardDescription>Monthly CIBIL score reports sent to your email</CardDescription>
            </CardHeader>
            <CardContent>
              {emailReports.length > 0 ? (
                <div className="space-y-4">
                  {emailReports.map((report) => (
                    <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{report.content.subject}</h4>
                        <p className="text-sm text-muted-foreground">
                          Sent to {report.emailAddress} on {report.sentAt.toLocaleDateString()}
                        </p>
                        <p className="text-sm mt-1">{report.content.summary}</p>
                      </div>
                      <Badge variant={report.status === "sent" ? "default" : "destructive"}>{report.status}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Send className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Reports Sent</h3>
                  <p className="text-muted-foreground mb-4">
                    You haven't sent any email reports yet. Send your first monthly report to track your progress.
                  </p>
                  <Button onClick={() => setShowEmailDialog(true)}>
                    <Mail className="w-4 h-4 mr-2" />
                    Send First Report
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
