"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Calendar,
  Clock,
  User,
  Building,
  AlertCircle,
  CheckCircle,
  MessageSquare,
  Send,
  Star,
  FileText,
} from "lucide-react"
import type { Complaint, Comment, User as UserType } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { getTimeAgo, formatResolutionTime } from "@/lib/utils"
import ComplaintTimeline from "./complaint-timeline"

interface ComplaintDetailDialogProps {
  complaint: Complaint | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpdate?: () => void
}

export default function ComplaintDetailDialog({ complaint, open, onOpenChange, onUpdate }: ComplaintDetailDialogProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState("")
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)
  const [staff, setStaff] = useState<UserType[]>([])
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)

  useEffect(() => {
    if (complaint) {
      setComments(complaint.comments || [])
      fetchStaff()
    }
  }, [complaint])

  const fetchStaff = async () => {
    try {
      const response = await fetch("/api/staff")
      const data = await response.json()
      setStaff(data.staff || [])
    } catch (error) {
      console.error("Failed to fetch staff:", error)
    }
  }

  const handleStatusUpdate = async (newStatus: string) => {
    if (!complaint || !user) return

    // Check if staff member is authorized to update this complaint
    if (user.role === "staff" && complaint.assignedTo !== user.id) {
      toast({
        title: "Access Denied",
        description: "You can only update complaints assigned to you",
        variant: "destructive",
      })
      return
    }

    setIsUpdatingStatus(true)
    try {
      const response = await fetch(`/api/complaints/${complaint.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          userId: user.id,
          userRole: user.role,
        }),
      })

      if (response.ok) {
        toast({
          title: "Status Updated",
          description: `Complaint status changed to ${newStatus.replace("-", " ")}`,
        })
        onUpdate?.()
      } else {
        const error = await response.json()
        toast({
          title: "Update Failed",
          description: error.error || "Failed to update complaint status",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Failed to update complaint status",
        variant: "destructive",
      })
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  const handleReassign = async (newAssigneeId: string) => {
    if (!complaint || !user) return

    // Only admins can reassign complaints
    if (user.role !== "admin") {
      toast({
        title: "Access Denied",
        description: "Only administrators can reassign complaints",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await fetch(`/api/complaints/${complaint.id}/reassign`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newAssigneeId,
          assignedBy: user.id,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        toast({
          title: "Complaint Reassigned",
          description: data.message,
        })
        onUpdate?.()
      } else {
        const error = await response.json()
        throw new Error(error.error)
      }
    } catch (error) {
      toast({
        title: "Reassignment Failed",
        description: error instanceof Error ? error.message : "Failed to reassign complaint",
        variant: "destructive",
      })
    }
  }

  const handleAddComment = async () => {
    if (!complaint || !user || !newComment.trim()) return

    setIsSubmittingComment(true)
    try {
      const response = await fetch(`/api/complaints/${complaint.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: newComment.trim(),
          userId: user.id,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setComments([...comments, data.comment])
        setNewComment("")
        toast({
          title: "Comment Added",
          description: "Your comment has been added to the complaint",
        })
      } else {
        throw new Error("Failed to add comment")
      }
    } catch (error) {
      toast({
        title: "Comment Failed",
        description: "Failed to add comment",
        variant: "destructive",
      })
    } finally {
      setIsSubmittingComment(false)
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
        return <Clock className="h-4 w-4" />
      case "in-progress":
        return <AlertCircle className="h-4 w-4" />
      case "solved":
        return <Star className="h-4 w-4" />
      case "resolved":
      case "closed":
        return <CheckCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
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

  const canUpdateStatus = () => {
    if (!user || !complaint) return false

    // Admins can update any complaint
    if (user.role === "admin") return true

    // Staff can only update complaints assigned to them
    if (user.role === "staff") return complaint.assignedTo === user.id

    // Users can only confirm resolution of their own complaints
    if (user.role === "user") return complaint.userId === user.id && complaint.status === "solved"

    return false
  }

  const getAvailableStatusOptions = () => {
    if (!complaint || !user) return []

    if (user.role === "admin") {
      return ["assigned", "in-progress", "solved", "resolved", "closed"]
    }

    if (user.role === "staff" && complaint.assignedTo === user.id) {
      switch (complaint.status) {
        case "assigned":
          return ["in-progress"]
        case "in-progress":
          return ["solved"]
        default:
          return []
      }
    }

    if (user.role === "user" && complaint.userId === user.id && complaint.status === "solved") {
      return ["resolved"]
    }

    return []
  }

  if (!complaint) return null

  const assignedStaff = staff.find((s) => s.id === complaint.assignedTo)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <FileText className="h-5 w-5" />
            Complaint Details
            <Badge className={`${getStatusColor(complaint.status)} border`}>
              {getStatusIcon(complaint.status)}
              <span className="ml-1 capitalize">{complaint.status.replace("-", " ")}</span>
            </Badge>
          </DialogTitle>
          <DialogDescription>
            Submitted on{" "}
            {new Date(complaint.createdAt).toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Complaint Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Complaint Information</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${getPriorityColor(complaint.priority)}`}></div>
                    <span className="text-sm font-medium">Priority: {complaint.priority.toUpperCase()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">{complaint.department}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">{complaint.designation}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">Nature: {complaint.nature}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{complaint.description}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Assignment Information</h3>
                <div className="space-y-3">
                  {assignedStaff ? (
                    <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                      <Avatar>
                        <AvatarFallback>
                          {assignedStaff.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{assignedStaff.name}</p>
                        <p className="text-sm text-gray-600">{assignedStaff.designation}</p>
                        <div className="flex gap-1 mt-1">
                          {assignedStaff.specialization?.map((spec) => (
                            <Badge key={spec} variant="outline" className="text-xs">
                              {spec}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 italic">Not assigned</p>
                  )}
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Timeline</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span>Created: {getTimeAgo(complaint.createdAt)}</span>
                  </div>
                  {complaint.solvedAt && (
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-green-500" />
                      <span>Solved: {getTimeAgo(complaint.solvedAt)}</span>
                    </div>
                  )}
                  {complaint.resolvedAt && (
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-emerald-500" />
                      <span>
                        Resolved: {getTimeAgo(complaint.resolvedAt)} (
                        {formatResolutionTime(complaint.createdAt, complaint.resolvedAt)})
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Actions */}
          {canUpdateStatus() && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Actions</h3>
              <div className="flex flex-wrap gap-3">
                {getAvailableStatusOptions().map((status) => (
                  <Button
                    key={status}
                    onClick={() => handleStatusUpdate(status)}
                    disabled={isUpdatingStatus}
                    className="capitalize"
                  >
                    {status === "in-progress" && <AlertCircle className="h-4 w-4 mr-2" />}
                    {status === "solved" && <Star className="h-4 w-4 mr-2" />}
                    {status === "resolved" && <CheckCircle className="h-4 w-4 mr-2" />}
                    {status.replace("-", " ")}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Reassignment (Admin only) */}
          {user?.role === "admin" && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Reassign Complaint</h3>
              <Select onValueChange={handleReassign}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select staff member to reassign" />
                </SelectTrigger>
                <SelectContent>
                  {staff
                    .filter((s) => s.specialization?.includes(complaint.nature))
                    .map((staffMember) => (
                      <SelectItem key={staffMember.id} value={staffMember.id}>
                        {staffMember.name} - {staffMember.designation}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <Separator />

          {/* Comments Section */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Comments ({comments.length})
            </h3>

            {/* Add Comment */}
            <div className="space-y-3">
              <Textarea
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="min-h-[80px]"
              />
              <Button
                onClick={handleAddComment}
                disabled={!newComment.trim() || isSubmittingComment}
                className="w-full sm:w-auto"
              >
                <Send className="h-4 w-4 mr-2" />
                {isSubmittingComment ? "Adding..." : "Add Comment"}
              </Button>
            </div>

            {/* Comments List */}
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {comments.length === 0 ? (
                <p className="text-sm text-gray-500 italic text-center py-4">No comments yet</p>
              ) : (
                comments.map((comment) => (
                  <div key={comment.id} className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">User</span>
                      <span className="text-xs text-gray-500">{getTimeAgo(comment.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-700">{comment.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <Separator />

          {/* Timeline */}
          {complaint && <ComplaintTimeline complaintId={complaint.id} />}
        </div>
      </DialogContent>
    </Dialog>
  )
}
