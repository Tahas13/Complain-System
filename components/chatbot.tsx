"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, Send, X, Bot, User, Minimize2, Maximize2 } from "lucide-react"

interface Message {
  id: string
  text: string
  sender: "user" | "bot"
  timestamp: Date
  suggestions?: string[]
}

interface ChatbotProps {
  userRole: "user" | "staff" | "admin"
}

// Define greetings with proper typing
const greetings: Record<string, { content: string; suggestions: string[] }> = {
  admin: {
    content:
      "Hello! I'm your AI assistant. I can help you with complaint management tasks. What would you like to know?",
    suggestions: [
      "How do I view system analytics?",
      "How to reassign complaints?",
      "Staff performance metrics",
      "System configuration help",
    ],
  },
  staff: {
    content:
      "Hello! I'm your AI assistant. I can help you with your assigned complaints and tasks. What would you like to know?",
    suggestions: [
      "How do I update complaint status?",
      "View my assigned complaints",
      "How to mark complaints as solved?",
      "Performance tracking help",
    ],
  },
  user: {
    content:
      "Hello! I'm your AI assistant. I can help you with submitting and tracking your complaints. What would you like to know?",
    suggestions: [
      "How do I submit a complaint?",
      "Track my complaint status",
      "How to confirm resolution?",
      "Contact support team",
    ],
  },
}

export default function Chatbot({ userRole }: ChatbotProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: greetings[userRole].content,
      sender: "bot",
      timestamp: new Date(),
      suggestions: greetings[userRole].suggestions,
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const [isTyping, setIsTyping] = useState(false)

  function getRoleBasedSuggestions(role: string): string[] {
    return greetings[role]?.suggestions || []
  }

  const getResponseForQuery = (query: string, role: string): { text: string; suggestions?: string[] } => {
    const lowerQuery = query.toLowerCase()

    // Role-specific responses
    if (role === "admin") {
      if (lowerQuery.includes("analytics") || lowerQuery.includes("reports")) {
        return {
          text: "To view system analytics, go to the Analytics tab in your dashboard. You can see complaint trends, staff performance, resolution times, and department-wise statistics. Use the filters to customize your view.",
          suggestions: ["Staff workload management", "Export reports", "Performance metrics"],
        }
      }
      if (lowerQuery.includes("reassign") || lowerQuery.includes("assign")) {
        return {
          text: "To reassign complaints: 1) Open the complaint details, 2) Click 'Reassign' button, 3) Select a staff member with appropriate specialization. The system will automatically notify the new assignee.",
          suggestions: ["Staff specializations", "Workload balancing", "Assignment rules"],
        }
      }
      if (lowerQuery.includes("staff") && lowerQuery.includes("performance")) {
        return {
          text: "Staff performance metrics include resolution rate, average resolution time, customer satisfaction, and workload distribution. Access these through the Staff Management section.",
          suggestions: ["Individual staff reports", "Team comparisons", "Performance trends"],
        }
      }
    }

    if (role === "staff") {
      if (lowerQuery.includes("update") && lowerQuery.includes("status")) {
        return {
          text: "To update complaint status: 1) Go to 'My Assignments' tab, 2) Find the complaint, 3) Use the status dropdown or quick action buttons. Available transitions: Assigned → In Progress → Solved.",
          suggestions: ["Status workflow", "Timeline tracking", "User notifications"],
        }
      }
      if (lowerQuery.includes("assigned") || lowerQuery.includes("my complaints")) {
        return {
          text: "Your assigned complaints are in the 'My Assignments' tab. You can filter by status, search by keywords, and see priority levels. Click 'View Details' for complete information.",
          suggestions: ["Priority handling", "Workload management", "Status updates"],
        }
      }
      if (lowerQuery.includes("solved") || lowerQuery.includes("mark")) {
        return {
          text: "To mark a complaint as solved: 1) Ensure you've completed the work, 2) Click 'Mark Solved' button, 3) The user will be notified to confirm resolution. They can accept or request further work.",
          suggestions: ["User confirmation process", "Reopened complaints", "Resolution tracking"],
        }
      }
    }

    if (role === "user") {
      if (lowerQuery.includes("submit") || lowerQuery.includes("create")) {
        return {
          text: "To submit a complaint: 1) Click 'Submit New Complaint', 2) Select the issue type, 3) Set priority level, 4) Provide detailed description, 5) Submit. You'll get automatic assignment to a specialist.",
          suggestions: ["Complaint types", "Priority levels", "Tracking status"],
        }
      }
      if (lowerQuery.includes("track") || lowerQuery.includes("status")) {
        return {
          text: "Track your complaints in the 'My Complaints' section. You can see current status, assigned staff, timeline, and estimated resolution time. You'll receive notifications for updates.",
          suggestions: ["Status meanings", "Timeline details", "Communication options"],
        }
      }
      if (lowerQuery.includes("confirm") || lowerQuery.includes("resolution")) {
        return {
          text: "When staff marks your complaint as solved, you'll get a notification. Click 'Confirm Resolution' if satisfied, or 'Still Having Issues' to reopen. Your feedback helps improve our service.",
          suggestions: ["Feedback importance", "Reopening process", "Service rating"],
        }
      }
    }

    // General responses
    if (lowerQuery.includes("help") || lowerQuery.includes("support")) {
      return {
        text: "I'm here to help! You can ask me about complaint management, system features, or specific processes. What would you like to know more about?",
        suggestions: getRoleBasedSuggestions(role),
      }
    }

    if (lowerQuery.includes("notification")) {
      return {
        text: "Notifications keep you updated on complaint progress. Click the bell icon to see recent updates. You can mark individual notifications as read or mark all as read at once.",
        suggestions: ["Notification types", "Settings", "Email notifications"],
      }
    }

    // Default response
    return {
      text: "I understand you're asking about complaint management. Could you be more specific? I can help with submitting complaints, tracking status, updating assignments, or system navigation.",
      suggestions: getRoleBasedSuggestions(role),
    }
  }

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: text.trim(),
      sender: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue("")
    setIsTyping(true)

    // Simulate typing delay
    setTimeout(
      () => {
        const response = getResponseForQuery(text, userRole)
        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: response.text,
          sender: "bot",
          timestamp: new Date(),
          suggestions: response.suggestions,
        }

        setMessages((prev) => [...prev, botMessage])
        setIsTyping(false)
      },
      1000 + Math.random() * 1000,
    )
  }

  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion)
  }

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-300 z-50"
        size="icon"
      >
        <MessageCircle className="h-6 w-6 text-white" />
      </Button>
    )
  }

  return (
    <Card
      className={`fixed bottom-6 right-6 w-96 bg-white shadow-2xl border-0 z-50 transition-all duration-300 ${
        isMinimized ? "h-16" : "h-[500px]"
      }`}
    >
      <CardHeader className="flex flex-row items-center justify-between p-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5" />
          <CardTitle className="text-sm font-medium">AI Assistant</CardTitle>
          <Badge variant="secondary" className="text-xs bg-white/20 text-white border-0">
            {userRole}
          </Badge>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMinimized(!isMinimized)}
            className="h-6 w-6 text-white hover:bg-white/20"
          >
            {isMinimized ? <Maximize2 className="h-3 w-3" /> : <Minimize2 className="h-3 w-3" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(false)}
            className="h-6 w-6 text-white hover:bg-white/20"
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      </CardHeader>

      {!isMinimized && (
        <CardContent className="flex flex-col h-[436px] p-0">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.sender === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-900 border border-gray-200"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {message.sender === "bot" && <Bot className="h-4 w-4 mt-0.5 text-blue-600" />}
                    {message.sender === "user" && <User className="h-4 w-4 mt-0.5" />}
                    <div className="flex-1">
                      <p className="text-sm">{message.text}</p>
                      <p className="text-xs opacity-70 mt-1">
                        {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>

                  {message.suggestions && (
                    <div className="mt-3 space-y-1">
                      <p className="text-xs opacity-70">Suggested questions:</p>
                      <div className="flex flex-wrap gap-1">
                        {message.suggestions.map((suggestion, index) => (
                          <Button
                            key={index}
                            variant="outline"
                            size="sm"
                            onClick={() => handleSuggestionClick(suggestion)}
                            className="text-xs h-6 px-2 bg-white/10 border-white/20 hover:bg-white/20"
                          >
                            {suggestion}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-lg p-3 border border-gray-200">
                  <div className="flex items-center gap-2">
                    <Bot className="h-4 w-4 text-blue-600" />
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t p-4">
            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask me anything about complaint management..."
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage(inputValue)}
                className="flex-1 text-sm"
              />
              <Button
                onClick={() => handleSendMessage(inputValue)}
                disabled={!inputValue.trim() || isTyping}
                size="icon"
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  )
}
