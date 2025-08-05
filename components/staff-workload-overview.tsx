"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Users, Clock, CheckCircle, AlertTriangle } from "lucide-react"
import type { User, Complaint } from "@/lib/types"

interface StaffWorkloadOverviewProps {
  onStaffSelect?: (staffId: string) => void
}

export default function StaffWorkloadOverview({ onStaffSelect }: StaffWorkloadOverviewProps) {
  const [staff, setStaff] = useState<User[]>([])
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [staffResponse, complaintsResponse] = await Promise.all([fetch("/api/staff"), fetch("/api/complaints")])

      const staffData = await staffResponse.json()
      const complaintsData = await complaintsResponse.json()

      setStaff(staffData.staff || [])
      setComplaints(complaintsData.complaints || [])
    } catch (error) {
      console.error("Failed to fetch data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStaffWorkload = (staffId: string) => {
    const staffComplaints = complaints.filter((c) => c.assignedTo === staffId)
    const active = staffComplaints.filter((c) => c.status === "assigned" || c.status === "in-progress").length
    const resolved = staffComplaints.filter((c) => c.status === "resolved" || c.status === "closed").length
    const total = staffComplaints.length

    return { active, resolved, total }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Staff Workload Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Staff Workload Overview
        </CardTitle>
        <CardDescription>Current workload distribution across staff members</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {staff
            .filter((s) => s.isAvailable) // Updated line here
            .map((staffMember) => {
              const workload = getStaffWorkload(staffMember.id)
              const workloadPercentage = workload.total > 0 ? (workload.active / Math.max(workload.total, 1)) * 100 : 0

              return (
                <div
                  key={staffMember.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => onStaffSelect?.(staffMember.id)}
                >
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>
                        {staffMember.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{staffMember.name}</p>
                      <p className="text-sm text-gray-600">{staffMember.designation}</p>
                      <div className="flex gap-1 mt-1">
                        {staffMember.specialization?.slice(0, 2).map((spec) => (
                          <Badge key={spec} variant="outline" className="text-xs">
                            {spec}
                          </Badge>
                        ))}
                        {staffMember.specialization && staffMember.specialization.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{staffMember.specialization.length - 2}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-4 mb-2">
                      <div className="flex items-center gap-1 text-sm">
                        <Clock className="h-4 w-4 text-orange-500" />
                        <span>{workload.active}</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span>{workload.resolved}</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm">
                        <AlertTriangle className="h-4 w-4 text-gray-500" />
                        <span>{workload.total}</span>
                      </div>
                    </div>
                    <div className="w-32">
                      <Progress value={workloadPercentage} className="h-2" />
                      <p className="text-xs text-gray-500 mt-1">{workloadPercentage.toFixed(0)}% active</p>
                    </div>
                  </div>
                </div>
              )
            })}
        </div>
      </CardContent>
    </Card>
  )
}
