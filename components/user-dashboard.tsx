"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Plus,
  LogOut,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  FileText,
  Search,
  Calendar,
  User,
  Building,
  Star,
  Filter,
  BarChart3,
  Activity,
  Zap,
} from "lucide-react"
import type { Complaint } from "@/lib/types"
import SubmitComplaintDialog from "./submit-complaint-dialog"
import ComplaintDetailDialog from "./complaint-detail-dialog"
import ComplaintConfirmationDialog from "./complaint-confirmation-dialog"
import NotificationDropdown from "./notification-dropdown"
import Chatbot from "./chatbot"
import { formatResolutionTime, getTimeAgo } from "@/lib/utils"

export default function UserDashboard() {
  const { user, logout } = useAuth()
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [isSubmitDialogOpen, setIsSubmitDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedComplaintForDetail, setSelectedComplaintForDetail] = useState<Complaint | null>(null)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)
  const [selectedComplaintForConfirmation, setSelectedComplaintForConfirmation] = useState<Complaint | null>(null)
  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    fetchComplaints()
  }, [user])

  const fetchComplaints = async () => {
    if (!user) return

    try {
      const response = await fetch(`/api/complaints?userId=${user.id}`)
      const data = await response.json()
      setComplaints(data.complaints || [])

      // Check for solved complaints that need confirmation
      const solvedComplaints = (data.complaints || []).filter((c: Complaint) => c.status === "solved")
      if (solvedComplaints.length > 0) {
        setSelectedComplaintForConfirmation(solvedComplaints[0])
        setIsConfirmationDialogOpen(true)
      }
    } catch (error) {
      console.error("Failed to fetch complaints:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "assigned":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "in-progress":
        return "bg-orange-100 text-orange-800 border-orange-200"
      case "solved":
        return "bg-green-100 text-green-800 border-green-200"
      case "resolved":
        return "bg-emerald-100 text-emerald-800 border-emerald-200"
      case "closed":
        return "bg-gray-100 text-gray-800 border-gray-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "assigned":
        return <Clock className="h-3 w-3" />
      case "in-progress":
        return <AlertCircle className="h-3 w-3" />
      case "solved":
        return <Star className="h-3 w-3" />
      case "resolved":
      case "closed":
        return <CheckCircle className="h-3 w-3" />
      default:
        return <Clock className="h-3 w-3" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-500"
      case "high":
        return "bg-orange-500"
      case "medium":
        return "bg-yellow-500"
      case "low":
        return "bg-green-500"
      default:
        return "bg-gray-500"
    }
  }

  const handleViewDetails = (complaint: Complaint) => {
    setSelectedComplaintForDetail(complaint)
    setIsDetailDialogOpen(true)
  }

  const handleConfirmSolution = (complaint: Complaint) => {
    setSelectedComplaintForConfirmation(complaint)
    setIsConfirmationDialogOpen(true)
  }

  const filteredComplaints = complaints.filter((complaint) => {
    const matchesSearch =
      complaint.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      complaint.nature.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === "all" || complaint.status === filterStatus
    return matchesSearch && matchesFilter
  })

  const stats = {
    total: complaints.length,
    active: complaints.filter((c) => ["assigned", "in-progress"].includes(c.status)).length,
    solved: complaints.filter((c) => c.status === "solved").length,
    resolved: complaints.filter((c) => ["resolved", "closed"].includes(c.status)).length,
    thisMonth: complaints.filter((c) => {
      const complaintDate = new Date(c.createdAt)
      const now = new Date()
      return complaintDate.getMonth() === now.getMonth() && complaintDate.getFullYear() === now.getFullYear()
    }).length,
  }

  const resolutionRate = stats.total > 0 ? (stats.resolved / stats.total) * 100 : 0

  const avgResolutionTime =
    complaints.filter((c) => c.resolvedAt).length > 0
      ? complaints
          .filter((c) => c.resolvedAt)
          .reduce((acc, c) => {
            const time = new Date(c.resolvedAt!).getTime() - new Date(c.createdAt).getTime()
            return acc + time
          }, 0) / complaints.filter((c) => c.resolvedAt).length
      : 0

  const formatAvgResolutionTime = (timeInMs: number): string => {
    const minutes = Math.floor(timeInMs / (1000 * 60))
    const hours = Math.floor(timeInMs / (1000 * 60 * 60))
    const days = Math.floor(timeInMs / (1000 * 60 * 60 * 24))

    if (minutes < 60) return `${minutes}m`
    if (hours < 24) return `${hours}h`
    return `${days}d`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Modern Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Avatar className="h-12 w-12 bg-gradient-to-r from-blue-500 to-purple-600 ring-2 ring-white shadow-lg">
                <AvatarFallback className="text-white font-semibold text-lg">
                  {user?.name
                    ?.split(" ")
                    .map((n) => n[0])
                    .join("") || "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name?.split(" ")[0]}</h1>
                <p className="text-sm text-gray-600 flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  {user?.department} • {user?.designation}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={() => setIsSubmitDialogOpen(true)}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Complaint
              </Button>
              <NotificationDropdown userId={user?.id || ""} />
              <Button variant="outline" onClick={logout} className="border-gray-300 hover:bg-gray-50 bg-transparent">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-3 bg-white/60 backdrop-blur-sm border border-gray-200 shadow-sm">
            <TabsTrigger value="overview" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <BarChart3 className="h-4 w-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="complaints" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <FileText className="h-4 w-4 mr-2" />
              My Complaints
            </TabsTrigger>
            <TabsTrigger value="analytics" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <Activity className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            {/* Enhanced Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-700">Total Complaints</p>
                      <p className="text-3xl font-bold text-blue-900">{stats.total}</p>
                      <p className="text-xs text-blue-600 mt-1">{stats.thisMonth} this month</p>
                    </div>
                    <div className="p-3 bg-blue-200 rounded-full">
                      <FileText className="h-6 w-6 text-blue-700" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-orange-700">Active</p>
                      <p className="text-3xl font-bold text-orange-900">{stats.active}</p>
                      <Progress value={(stats.active / Math.max(stats.total, 1)) * 100} className="h-2 mt-2" />
                    </div>
                    <div className="p-3 bg-orange-200 rounded-full">
                      <Zap className="h-6 w-6 text-orange-700" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-700">Awaiting Confirmation</p>
                      <p className="text-3xl font-bold text-green-900">{stats.solved}</p>
                      {stats.solved > 0 && (
                        <Badge className="bg-green-200 text-green-800 text-xs mt-1">Action Required</Badge>
                      )}
                    </div>
                    <div className="p-3 bg-green-200 rounded-full">
                      <Star className="h-6 w-6 text-green-700" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-emerald-700">Resolved</p>
                      <p className="text-3xl font-bold text-emerald-900">{stats.resolved}</p>
                      <p className="text-xs text-emerald-600 mt-1">{resolutionRate.toFixed(0)}% success rate</p>
                    </div>
                    <div className="p-3 bg-emerald-200 rounded-full">
                      <CheckCircle className="h-6 w-6 text-emerald-700" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-blue-600" />
                  Quick Actions
                </CardTitle>
                <CardDescription>Common tasks and shortcuts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button
                    onClick={() => setIsSubmitDialogOpen(true)}
                    className="h-20 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white flex-col gap-2"
                  >
                    <Plus className="h-6 w-6" />
                    Submit New Complaint
                  </Button>
                  <Button
                    onClick={() => setActiveTab("complaints")}
                    variant="outline"
                    className="h-20 flex-col gap-2 hover:bg-blue-50"
                  >
                    <FileText className="h-6 w-6" />
                    View All Complaints
                  </Button>
                  <Button
                    onClick={() => setActiveTab("analytics")}
                    variant="outline"
                    className="h-20 flex-col gap-2 hover:bg-purple-50"
                  >
                    <BarChart3 className="h-6 w-6" />
                    View Analytics
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-purple-600" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {complaints.slice(0, 5).map((complaint) => (
                    <div key={complaint.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                      <div className={`w-3 h-3 rounded-full ${getPriorityColor(complaint.priority)}`}></div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">
                          {complaint.nature} - {complaint.department}
                        </p>
                        <p className="text-sm text-gray-600">{getTimeAgo(complaint.updatedAt)}</p>
                      </div>
                      <Badge className={getStatusColor(complaint.status)}>{complaint.status.replace("-", " ")}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="complaints" className="space-y-6">
            {/* Enhanced Search and Filter */}
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search complaints..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-gray-400" />
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    >
                      <option value="all">All Status</option>
                      <option value="assigned">Assigned</option>
                      <option value="in-progress">In Progress</option>
                      <option value="solved">Solved</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Enhanced Complaints List */}
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-900">My Complaints</CardTitle>
                <CardDescription>Track and manage your submitted complaints</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-3 text-gray-600">Loading complaints...</span>
                  </div>
                ) : filteredComplaints.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {searchTerm || filterStatus !== "all" ? "No complaints found" : "No complaints yet"}
                    </h3>
                    <p className="text-gray-600 mb-6">
                      {searchTerm || filterStatus !== "all"
                        ? "Try adjusting your search or filter criteria"
                        : "Get started by submitting your first complaint"}
                    </p>
                    {!searchTerm && filterStatus === "all" && (
                      <Button
                        onClick={() => setIsSubmitDialogOpen(true)}
                        className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Submit Complaint
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {filteredComplaints.map((complaint, index) => (
                      <div
                        key={complaint.id}
                        className="p-6 hover:bg-gray-50/50 transition-all duration-300 animate-fade-in group"
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-3">
                              <div className={`w-3 h-3 rounded-full ${getPriorityColor(complaint.priority)}`}></div>
                              <Badge variant="outline" className="text-xs font-medium">
                                {complaint.nature}
                              </Badge>
                              <Badge className={`text-xs font-medium border ${getStatusColor(complaint.status)}`}>
                                {getStatusIcon(complaint.status)}
                                <span className="ml-1 capitalize">{complaint.status.replace("-", " ")}</span>
                              </Badge>
                              <Badge variant="secondary" className="text-xs">
                                {complaint.priority.toUpperCase()}
                              </Badge>
                              {complaint.status === "solved" && (
                                <Badge className="bg-green-100 text-green-800 text-xs animate-pulse">
                                  Needs Confirmation
                                </Badge>
                              )}
                            </div>

                            <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                              {complaint.department} - {complaint.nature} Issue
                            </h3>

                            <p className="text-gray-600 mb-3 line-clamp-2">{complaint.description}</p>

                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {new Date(complaint.createdAt).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </div>
                              <div className="flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {complaint.designation}
                              </div>
                              {complaint.resolvedAt && (
                                <div className="flex items-center gap-1 text-green-600">
                                  <CheckCircle className="h-3 w-3" />
                                  Resolved in {formatResolutionTime(complaint.createdAt, complaint.resolvedAt)}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="ml-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            {complaint.status === "solved" && (
                              <Button
                                onClick={() => handleConfirmSolution(complaint)}
                                className="bg-green-600 hover:bg-green-700 text-white animate-pulse"
                                size="sm"
                              >
                                <Star className="h-4 w-4 mr-1" />
                                Confirm Solution
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewDetails(complaint)}
                              className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-colors"
                            >
                              <FileText className="h-4 w-4 mr-1" />
                              View Details
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            {/* Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-purple-700">Resolution Rate</p>
                      <p className="text-3xl font-bold text-purple-900">{resolutionRate.toFixed(0)}%</p>
                      <Progress value={resolutionRate} className="h-2 mt-2" />
                    </div>
                    <div className="p-3 bg-purple-200 rounded-full">
                      <TrendingUp className="h-6 w-6 text-purple-700" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-indigo-700">Avg Resolution Time</p>
                      <p className="text-3xl font-bold text-indigo-900">{formatAvgResolutionTime(avgResolutionTime)}</p>
                      <p className="text-xs text-indigo-600 mt-1">Average across all complaints</p>
                    </div>
                    <div className="p-3 bg-indigo-200 rounded-full">
                      <Clock className="h-6 w-6 text-indigo-700" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-pink-50 to-pink-100 border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-pink-700">This Month</p>
                      <p className="text-3xl font-bold text-pink-900">{stats.thisMonth}</p>
                      <p className="text-xs text-pink-600 mt-1">Complaints submitted</p>
                    </div>
                    <div className="p-3 bg-pink-200 rounded-full">
                      <BarChart3 className="h-6 w-6 text-pink-700" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Complaint Types Breakdown */}
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                  Complaint Types Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(
                    complaints.reduce(
                      (acc, complaint) => {
                        acc[complaint.nature] = (acc[complaint.nature] || 0) + 1
                        return acc
                      },
                      {} as Record<string, number>,
                    ),
                  )
                    .sort(([, a], [, b]) => b - a)
                    .map(([nature, count]) => (
                      <div key={nature} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-4 h-4 bg-blue-500 rounded"></div>
                          <span className="font-medium">{nature}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-500 h-2 rounded-full"
                              style={{ width: `${(count / stats.total) * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium w-8 text-right">{count}</span>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <SubmitComplaintDialog
        open={isSubmitDialogOpen}
        onOpenChange={setIsSubmitDialogOpen}
        onSubmitSuccess={fetchComplaints}
      />
      <ComplaintDetailDialog
        complaint={selectedComplaintForDetail}
        open={isDetailDialogOpen}
        onOpenChange={setIsDetailDialogOpen}
      />
      <ComplaintConfirmationDialog
        complaint={selectedComplaintForConfirmation}
        open={isConfirmationDialogOpen}
        onOpenChange={setIsConfirmationDialogOpen}
        onConfirmationComplete={fetchComplaints}
        userId={user?.id || ""}
      />
      <Chatbot userRole="user" />
    </div>
  )
}
