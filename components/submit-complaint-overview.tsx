"use client"

import type React from "react"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { Building, User, FileText, Send, X } from "lucide-react"
import type { ComplaintNature } from "@/lib/types"

interface SubmitComplaintDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmitSuccess: () => void
}

const complaintNatures: { value: ComplaintNature; label: string; icon: string; description: string }[] = [
  { value: "OAS", label: "OAS", icon: "🖥️", description: "Office Automation System issues" },
  { value: "Internet", label: "Internet", icon: "🌐", description: "Internet connectivity problems" },
  { value: "IPTV", label: "IPTV", icon: "📺", description: "IPTV service and streaming issues" },
  { value: "Telephone", label: "Telephone", icon: "📞", description: "Phone system and calling issues" },
  { value: "Intercom", label: "Intercom", icon: "📢", description: "Internal communication system" },
  { value: "Computer", label: "Computer", icon: "💻", description: "Hardware and software problems" },
  { value: "Printer", label: "Printer", icon: "🖨️", description: "Printing and scanner issues" },
  { value: "CCTV", label: "CCTV", icon: "📹", description: "Security camera system" },
  { value: "Zoom Meeting", label: "Zoom Meeting", icon: "🎥", description: "Video conferencing issues" },
  { value: "PTCL Optix", label: "PTCL Optix", icon: "🔌", description: "PTCL Optix connectivity" },
  { value: "Others", label: "Others", icon: "❓", description: "Other technical issues" },
]

const departments = [
  "IT",
  "HR",
  "Finance",
  "Sales",
  "Marketing",
  "Operations",
  "Management",
  "Customer Service",
  "Legal",
  "R&D",
]

const priorities = [
  { value: "low", label: "Low", color: "bg-green-100 text-green-800", description: "Minor issue, can wait" },
  { value: "medium", label: "Medium", color: "bg-yellow-100 text-yellow-800", description: "Normal priority" },
  { value: "high", label: "High", color: "bg-orange-100 text-orange-800", description: "Important, needs attention" },
  {
    value: "urgent",
    label: "Urgent",
    color: "bg-red-100 text-red-800",
    description: "Critical, immediate action required",
  },
]

export default function SubmitComplaintDialog({ open, onOpenChange, onSubmitSuccess }: SubmitComplaintDialogProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    department: user?.department || "",
    designation: user?.designation || "",
    nature: "" as ComplaintNature | "",
    description: "",
    priority: "medium" as "low" | "medium" | "high" | "urgent",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setIsSubmitting(true)

    try {
      const response = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          userId: user.id,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        toast({
          title: "Complaint Submitted Successfully! 🎉",
          description: data.message,
        })
        onSubmitSuccess()
        onOpenChange(false)
        resetForm()
      } else {
        throw new Error("Failed to submit complaint")
      }
    } catch (error) {
      toast({
        title: "Submission Failed",
        description: "Failed to submit complaint. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setCurrentStep(1)
    setFormData({
      department: user?.department || "",
      designation: user?.designation || "",
      nature: "",
      description: "",
      priority: "medium",
    })
  }

  const nextStep = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1)
  }

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  const isStepValid = (step: number) => {
    switch (step) {
      case 1:
        return formData.department && formData.designation
      case 2:
        return formData.nature
      case 3:
        return formData.description.trim().length > 0
      default:
        return false
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="border-b pb-4">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <FileText className="h-6 w-6 text-blue-600" />
                Submit New Complaint
              </DialogTitle>
              <DialogDescription className="text-gray-600 mt-1">
                Fill out the form below to submit your complaint. We'll assign it to the right team member
                automatically.
              </DialogDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center mt-6">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                    step <= currentStep ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {step}
                </div>
                {step < 3 && (
                  <div
                    className={`w-16 h-1 mx-2 transition-colors ${step < currentStep ? "bg-blue-600" : "bg-gray-200"}`}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="text-center mt-2">
            <span className="text-sm text-gray-600">
              Step {currentStep} of 3:{" "}
              {currentStep === 1 ? "Basic Information" : currentStep === 2 ? "Issue Type" : "Description"}
            </span>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 pt-6">
          {/* Step 1: Basic Information */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="department" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Building className="h-4 w-4" />
                    Department
                  </Label>
                  <Select
                    value={formData.department}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, department: value }))}
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Select your department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((dept) => (
                        <SelectItem key={dept} value={dept}>
                          {dept}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="designation" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Your Designation
                  </Label>
                  <Input
                    id="designation"
                    value={formData.designation}
                    onChange={(e) => setFormData((prev) => ({ ...prev, designation: e.target.value }))}
                    placeholder="Enter your job title"
                    className="h-11"
                    required
                  />
                </div>
              </div>

              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-100 rounded-full">
                      <User className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-blue-900">Your Information</h4>
                      <p className="text-sm text-blue-700 mt-1">
                        We've pre-filled your department and designation based on your profile. Please verify and update
                        if needed.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Step 2: Issue Type */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-3">
                <Label className="text-sm font-medium text-gray-700">What type of issue are you experiencing?</Label>
                <div className="grid grid-cols-2 gap-3">
                  {complaintNatures.map((nature) => (
                    <Card
                      key={nature.value}
                      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                        formData.nature === nature.value
                          ? "ring-2 ring-blue-500 bg-blue-50 border-blue-200"
                          : "hover:border-gray-300"
                      }`}
                      onClick={() => setFormData((prev) => ({ ...prev, nature: nature.value }))}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{nature.icon}</span>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{nature.label}</h4>
                            <p className="text-xs text-gray-600 mt-1">{nature.description}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium text-gray-700">Priority Level</Label>
                <div className="grid grid-cols-2 gap-3">
                  {priorities.map((priority) => (
                    <Card
                      key={priority.value}
                      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                        formData.priority === priority.value
                          ? "ring-2 ring-blue-500 bg-blue-50 border-blue-200"
                          : "hover:border-gray-300"
                      }`}
                      onClick={() => setFormData((prev) => ({ ...prev, priority: priority.value as any }))}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <Badge className={priority.color}>{priority.label}</Badge>
                          <div className="flex-1">
                            <p className="text-sm text-gray-600">{priority.description}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Description */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                  Describe the issue in detail
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Please provide a detailed description of the issue you're experiencing. Include any error messages, when it started, and steps you've already tried..."
                  rows={6}
                  className="resize-none"
                  required
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Be as specific as possible to help us resolve your issue quickly</span>
                  <span>{formData.description.length}/1000</span>
                </div>
              </div>

              {/* Summary Card */}
              <Card className="bg-gray-50 border-gray-200">
                <CardContent className="p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Complaint Summary</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Department:</span>
                      <span className="font-medium">{formData.department}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Issue Type:</span>
                      <span className="font-medium">{formData.nature}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Priority:</span>
                      <Badge className={priorities.find((p) => p.value === formData.priority)?.color}>
                        {formData.priority.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1}
              className="flex items-center gap-2 bg-transparent"
            >
              ← Previous
            </Button>

            {currentStep < 3 ? (
              <Button
                type="button"
                onClick={nextStep}
                disabled={!isStepValid(currentStep)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
              >
                Next →
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={isSubmitting || !isStepValid(currentStep)}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Complaint
                  </>
                )}
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
