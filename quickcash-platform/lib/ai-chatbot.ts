import type { CibilScoreHistory, CibilFactor, CibilInsight } from "./types"

export interface ChatMessage {
  id: string
  type: "user" | "bot"
  message: string
  timestamp: Date
  suggestions?: string[]
}

export interface ChatbotResponse {
  message: string
  suggestions?: string[]
  actionItems?: string[]
}

export class CibilAIChatbot {
  private scoreHistory: CibilScoreHistory[]
  private insights: CibilInsight[]
  private currentScore: number | null

  constructor(scoreHistory: CibilScoreHistory[], insights: CibilInsight[], currentScore: number | null) {
    this.scoreHistory = scoreHistory
    this.insights = insights
    this.currentScore = currentScore
  }

  private getScoreRange(score: number): string {
    if (score >= 750) return "excellent"
    if (score >= 700) return "good"
    if (score >= 650) return "fair"
    return "poor"
  }

  private getPersonalizedGreeting(): string {
    if (!this.currentScore) {
      return "Hello! I'm your CIBIL improvement assistant. I notice you don't have a current score yet. Let me help you understand how to build and improve your credit score."
    }

    const range = this.getScoreRange(this.currentScore)
    const greetings = {
      excellent: `Great to see you! With a score of ${this.currentScore}, you're in excellent shape. Let's discuss how to maintain this stellar rating.`,
      good: `Hello! Your score of ${this.currentScore} is good, but there's always room for improvement. I can help you reach the excellent range.`,
      fair: `Hi there! Your score of ${this.currentScore} shows you're on the right track. Let's work together to boost it into the good range.`,
      poor: `Hello! Don't worry about your current score of ${this.currentScore}. With the right strategies, we can significantly improve it. I'm here to help!`,
    }

    return greetings[range]
  }

  private analyzeFactors(): { positive: CibilFactor[]; negative: CibilFactor[]; neutral: CibilFactor[] } {
    if (this.scoreHistory.length === 0) {
      return { positive: [], negative: [], neutral: [] }
    }

    const latestFactors = this.scoreHistory[this.scoreHistory.length - 1].factors
    return {
      positive: latestFactors.filter((f) => f.impact === "positive"),
      negative: latestFactors.filter((f) => f.impact === "negative"),
      neutral: latestFactors.filter((f) => f.impact === "neutral"),
    }
  }

  private getScoreTrend(): "improving" | "declining" | "stable" {
    if (this.scoreHistory.length < 2) return "stable"

    const recent = this.scoreHistory.slice(-3)
    const changes = recent.slice(1).map((entry, index) => entry.score - recent[index].score)
    const avgChange = changes.reduce((sum, change) => sum + change, 0) / changes.length

    if (avgChange > 5) return "improving"
    if (avgChange < -5) return "declining"
    return "stable"
  }

  private matchIntent(message: string): string {
    const lowerMessage = message.toLowerCase()

    // Greeting patterns
    if (lowerMessage.match(/^(hi|hello|hey|good morning|good afternoon|good evening)/)) {
      return "greeting"
    }

    // Score improvement patterns
    if (lowerMessage.includes("improve") || lowerMessage.includes("increase") || lowerMessage.includes("boost")) {
      return "improve_score"
    }

    // Credit utilization patterns
    if (
      lowerMessage.includes("utilization") ||
      lowerMessage.includes("credit card") ||
      lowerMessage.includes("usage")
    ) {
      return "credit_utilization"
    }

    // Payment history patterns
    if (lowerMessage.includes("payment") || lowerMessage.includes("pay") || lowerMessage.includes("due")) {
      return "payment_history"
    }

    // Credit inquiries patterns
    if (lowerMessage.includes("inquiry") || lowerMessage.includes("inquiries") || lowerMessage.includes("hard pull")) {
      return "credit_inquiries"
    }

    // Account age patterns
    if (lowerMessage.includes("age") || lowerMessage.includes("old") || lowerMessage.includes("close account")) {
      return "account_age"
    }

    // Credit mix patterns
    if (lowerMessage.includes("mix") || lowerMessage.includes("types") || lowerMessage.includes("variety")) {
      return "credit_mix"
    }

    // Timeline patterns
    if (lowerMessage.includes("how long") || lowerMessage.includes("when") || lowerMessage.includes("time")) {
      return "timeline"
    }

    // Score explanation patterns
    if (lowerMessage.includes("why") || lowerMessage.includes("reason") || lowerMessage.includes("factor")) {
      return "score_factors"
    }

    return "general"
  }

  public generateResponse(userMessage: string): ChatbotResponse {
    const intent = this.matchIntent(userMessage)
    const factors = this.analyzeFactors()
    const trend = this.getScoreTrend()

    switch (intent) {
      case "greeting":
        return {
          message: this.getPersonalizedGreeting(),
          suggestions: [
            "How can I improve my score?",
            "What factors affect my score?",
            "How long will it take to improve?",
            "Analyze my current situation",
          ],
        }

      case "improve_score":
        const improvements = []
        let message = "Here are personalized recommendations to improve your CIBIL score:\n\n"

        if (factors.negative.length > 0) {
          factors.negative.forEach((factor) => {
            switch (factor.category) {
              case "credit_utilization":
                improvements.push("• Reduce credit card usage to below 30% of your limit")
                improvements.push("• Consider making multiple payments per month")
                break
              case "payment_history":
                improvements.push("• Set up automatic payments to never miss due dates")
                improvements.push("• Pay at least the minimum amount on time")
                break
              case "new_credit":
                improvements.push("• Avoid applying for new credit for the next 6 months")
                improvements.push("• Space out credit applications by at least 6 months")
                break
            }
          })
        }

        if (improvements.length === 0) {
          improvements.push("• Maintain your current good habits")
          improvements.push("• Consider increasing your credit limits")
          improvements.push("• Keep old accounts open to maintain credit history")
        }

        message += improvements.join("\n")

        return {
          message,
          suggestions: [
            "How long will these changes take?",
            "What about credit utilization?",
            "Should I close old accounts?",
            "How often should I check my score?",
          ],
          actionItems: improvements,
        }

      case "credit_utilization":
        return {
          message: `Credit utilization is crucial for your score! Here's what you need to know:

• Keep total utilization below 30% (ideally under 10%)
• Pay down balances before statement dates
• Consider requesting credit limit increases
• Spread balances across multiple cards if needed

${
  factors.negative.some((f) => f.category === "credit_utilization")
    ? "I see this is currently impacting your score negatively. Focus on this first!"
    : "Your utilization looks good - keep it up!"
}`,
          suggestions: [
            "How do I calculate utilization?",
            "Should I pay before the due date?",
            "What if I need to use more credit?",
            "How often is utilization reported?",
          ],
        }

      case "payment_history":
        return {
          message: `Payment history is the most important factor (35% of your score):

• Never miss a payment - even one late payment hurts
• Set up automatic payments for at least the minimum
• Pay before the due date, not on it
• If you missed payments, get current and stay current

${
  factors.positive.some((f) => f.category === "payment_history")
    ? "Great job maintaining perfect payment history!"
    : "This area needs attention - focus on consistent payments."
}`,
          suggestions: [
            "What if I already missed payments?",
            "How long do late payments stay?",
            "Should I pay more than minimum?",
            "What about automatic payments?",
          ],
        }

      case "credit_inquiries":
        return {
          message: `Credit inquiries can temporarily lower your score:

• Hard inquiries stay on report for 2 years
• Multiple inquiries in 14-45 days count as one (for same loan type)
• Avoid unnecessary credit applications
• Shop for rates within a focused time period

${
  factors.negative.some((f) => f.category === "new_credit")
    ? "You have recent inquiries affecting your score. Avoid new applications for now."
    : "Your inquiry activity looks good!"
}`,
          suggestions: [
            "How much do inquiries hurt?",
            "What about soft inquiries?",
            "When can I apply for credit again?",
            "How to minimize inquiry impact?",
          ],
        }

      case "account_age":
        return {
          message: `Account age affects 15% of your score:

• Keep old accounts open, even if unused
• Average account age matters more than oldest account
• Don't close your first credit card
• Use old cards occasionally to keep them active

The longer your credit history, the better your score will be over time.`,
          suggestions: [
            "Should I close unused cards?",
            "What if there are annual fees?",
            "How often should I use old cards?",
            "Does closing accounts hurt immediately?",
          ],
        }

      case "credit_mix":
        return {
          message: `Credit mix accounts for 10% of your score:

• Having different types of credit helps (cards, loans, mortgage)
• Don't take unnecessary loans just for mix
• Manage existing accounts well first
• Mix matters more for people with limited credit history

${
  factors.neutral.some((f) => f.category === "credit_mix") || factors.positive.some((f) => f.category === "credit_mix")
    ? "Your credit mix looks balanced!"
    : "Consider diversifying your credit types over time."
}`,
          suggestions: [
            "What types of credit should I have?",
            "Should I get a personal loan?",
            "Is a mortgage good for my mix?",
            "How important is credit mix really?",
          ],
        }

      case "timeline":
        const timelineMessage = this.currentScore
          ? `Based on your current score of ${this.currentScore}:`
          : "Timeline for credit improvement:"

        return {
          message: `${timelineMessage}

• Small improvements: 1-2 months
• Significant changes: 3-6 months  
• Major improvements: 6-12 months
• Full recovery from major issues: 2-7 years

${
  trend === "improving"
    ? "Your score is already trending upward - keep it up!"
    : trend === "declining"
      ? "Your score is declining - time to take action!"
      : "Your score is stable - consistent good habits will help it grow."
}

The key is consistency and patience!`,
          suggestions: [
            "What can I do this month?",
            "How to track progress?",
            "What changes work fastest?",
            "How often should I check?",
          ],
        }

      case "score_factors":
        return {
          message: `Here's what's currently affecting your score:

${factors.positive.length > 0 ? "✅ **Positive Factors:**\n" + factors.positive.map((f) => `• ${f.description}`).join("\n") + "\n\n" : ""}
${factors.negative.length > 0 ? "❌ **Negative Factors:**\n" + factors.negative.map((f) => `• ${f.description}`).join("\n") + "\n\n" : ""}
${factors.neutral.length > 0 ? "➖ **Neutral Factors:**\n" + factors.neutral.map((f) => `• ${f.description}`).join("\n") : ""}

Focus on addressing the negative factors first for the biggest impact!`,
          suggestions: [
            "How to fix negative factors?",
            "Which factor is most important?",
            "How long to see changes?",
            "What should I prioritize?",
          ],
        }

      default:
        return {
          message: `I'm here to help you improve your CIBIL score! I can provide personalized advice based on your current score${this.currentScore ? ` of ${this.currentScore}` : ""} and credit factors.

Some things I can help with:
• Analyzing your current score factors
• Creating improvement strategies
• Explaining credit concepts
• Providing timelines for improvement
• Answering specific credit questions

What would you like to know about improving your credit score?`,
          suggestions: [
            "Analyze my current situation",
            "How can I improve my score?",
            "What factors affect my score?",
            "How long will improvement take?",
          ],
        }
    }
  }
}
