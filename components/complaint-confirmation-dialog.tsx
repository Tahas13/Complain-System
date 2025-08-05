"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, MessageSquare, Clock } from "lucide-react"
import type { Complaint } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

interface ComplaintConfirmationDialogProps {
  complaint: Complaint | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirmationComplete: () => void
  userId: string
}

export default function ComplaintConfirmationDialog({
  complaint,
  open,
  onOpenChange,
  onConfirmationComplete,
  userId,
}: ComplaintConfirmationDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [rejectionReason, setRejectionReason] = useState("")
  const [showRejectionForm, setShowRejectionForm] = useState(false)
  const { toast } = useToast()

  const handleConfirmation = async (confirmed: boolean) => {
    if (!complaint) return

    setIsSubmitting(true)

    try {
      const response = await fetch(`/api/complaints/${complaint.id}/confirm`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          confirmed,
          userId,
          reason: !confirmed ? rejectionReason : undefined,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: confirmed ? "Issue Confirmed as Resolved! ✅" : "Feedback Submitted 📝",
          description: data.message,
        })
        onConfirmationComplete()
        onOpenChange(false)
        setShowRejectionForm(false)
        setRejectionReason("")
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process your response. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!complaint || complaint.status !== "solved") return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-green-700">
            <CheckCircle className="h-5 w-5" />
            Issue Marked as Solved!
          </DialogTitle>
          <DialogDescription>
            Our team has marked your complaint as solved. Please confirm if your issue has been resolved.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Complaint Summary */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline">{complaint.nature}</Badge>
              <Badge className="bg-green-100 text-green-800">Solved</Badge>
            </div>
            <p className="text-sm text-gray-600 line-clamp-2">{complaint.description}</p>
            <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
              <Clock className="h-3 w-3" />
              Solved on {complaint.solvedAt ? new Date(complaint.solvedAt).toLocaleString() : "Unknown"}
            </div>
          </div>

          {!showRejectionForm ? (
            <div className="space-y-3">
              <p className="text-sm text-gray-700 font-medium">Has your issue been completely resolved?</p>

              <div className="flex gap-3">
                <Button
                  onClick={() => handleConfirmation(true)}
                  disabled={isSubmitting}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Yes, It's Resolved
                </Button>

                <Button
                  onClick={() => setShowRejectionForm(true)}
                  disabled={isSubmitting}
                  variant="outline"
                  className="flex-1 border-red-300 text-red-700 hover:bg-red-50"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  No, Still Having Issues
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-orange-700">
                <MessageSquare className="h-4 w-4" />
                <span className="font-medium">Tell us what's still not working</span>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason" className="text-sm">
                  Please describe what issues you're still experiencing (optional)
                </Label>
                <Textarea
                  id="reason"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g., The internet is still slow, the printer still won't connect..."
                  rows={3}
                  className="resize-none"
                />
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => handleConfirmation(false)}
                  disabled={isSubmitting}
                  className="flex-1 bg-orange-600 hover:bg-orange-700 text-white"
                >
                  {isSubmitting ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  ) : (
                    <MessageSquare className="h-4 w-4 mr-2" />
                  )}
                  Submit Feedback
                </Button>

                <Button
                  onClick={() => setShowRejectionForm(false)}
                  disabled={isSubmitting}
                  variant="outline"
                  className="flex-1"
                >
                  Back
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
