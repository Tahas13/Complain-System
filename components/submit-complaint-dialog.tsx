"use client"

import type React from "react"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Plus, Send } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { ComplaintNature, ComplaintPriority } from "@/lib/types"

const complaintNatures: ComplaintNature[] = [
  "Internet",
  "IPTV",
  "Telephone",
  "CCTV",
  "Zoom Meeting",
  "Computer",
  "Printer",
  "OAS",
  "Intercom",
  "PTCL Optix",
  "Others",
]

const priorities: ComplaintPriority[] = ["low", "medium", "high", "urgent"]

interface SubmitComplaintDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmitSuccess?: () => void
}

export default function SubmitComplaintDialog({ open, onOpenChange, onSubmitSuccess }: SubmitComplaintDialogProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  // const [open, setOpen] = useState(false) // Remove this line
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    nature: "" as ComplaintNature,
    description: "",
    priority: "medium" as ComplaintPriority,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setIsSubmitting(true)
    try {
      const response = await fetch("/api/complaints", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          userId: user.id,
          department: user.department,
          designation: user.designation,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        toast({
          title: "Complaint Submitted",
          description: data.message || "Your complaint has been submitted successfully",
        })
        setFormData({
          nature: "" as ComplaintNature,
          description: "",
          priority: "medium",
        })
        onOpenChange(false) // Use onOpenChange here
        onSubmitSuccess?.() // Use onSubmitSuccess here
      } else {
        throw new Error("Failed to submit complaint")
      }
    } catch (error) {
      toast({
        title: "Submission Failed",
        description: "Failed to submit your complaint. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Submit Complaint
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Submit New Complaint</DialogTitle>
          <DialogDescription>
            Describe your issue and we'll assign it to the appropriate staff member.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nature">Nature of Complaint</Label>
            <Select
              value={formData.nature}
              onValueChange={(value: ComplaintNature) => setFormData({ ...formData, nature: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select complaint type" />
              </SelectTrigger>
              <SelectContent>
                {complaintNatures.map((nature) => (
                  <SelectItem key={nature} value={nature}>
                    {nature}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority">Priority</Label>
            <Select
              value={formData.priority}
              onValueChange={(value: ComplaintPriority) => setFormData({ ...formData, priority: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {priorities.map((priority) => (
                  <SelectItem key={priority} value={priority}>
                    {priority.charAt(0).toUpperCase() + priority.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Please describe your issue in detail..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="min-h-[100px]"
              required
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || !formData.nature || !formData.description}>
              <Send className="h-4 w-4 mr-2" />
              {isSubmitting ? "Submitting..." : "Submit Complaint"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
