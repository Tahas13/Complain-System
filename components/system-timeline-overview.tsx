"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Clock, User, CheckCircle, Star, FileText, UserCheck, Activity, MessageCircle } from "lucide-react"
import type { TimelineEvent, Complaint } from "@/lib/types"
import { getTimeAgo } from "@/lib/utils"

export default function SystemTimelineOverview() {
  const [allTimelineEvents, setAllTimelineEvents] = useState<TimelineEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchAllTimelineEvents()
  }, [])

  const fetchAllTimelineEvents = async () => {
    try {
      const response = await fetch("/api/complaints") // Fetch all complaints
      const data = await response.json()
      const complaints: Complaint[] = data.complaints || []

      // Aggregate all timeline events from all complaints
      const aggregatedEvents: TimelineEvent[] = []
      complaints.forEach((complaint) => {
        complaint.timeline.forEach((event) => {
          aggregatedEvents.push({ ...event, complaintId: complaint.id }) // Ensure complaintId is present
        })
      })

      // Sort events by timestamp, newest first
      aggregatedEvents.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

      setAllTimelineEvents(aggregatedEvents)
    } catch (error) {
      console.error("Failed to fetch all timeline events:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getEventIcon = (type: string) => {
    switch (type) {
      case "created":
        return <FileText className="h-4 w-4" />
      case "assigned":
        return <User className="h-4 w-4" />
      case "status_changed":
        return <Activity className="h-4 w-4" />
      case "reassigned":
        return <UserCheck className="h-4 w-4" />
      case "solved":
        return <Star className="h-4 w-4" />
      case "resolved":
        return <CheckCircle className="h-4 w-4" />
      case "comment_added":
        return <MessageCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getEventColor = (type: string) => {
    switch (type) {
      case "created":
        return "bg-blue-100 text-blue-800"
      case "assigned":
        return "bg-purple-100 text-purple-800"
      case "status_changed":
        return "bg-orange-100 text-orange-800"
      case "reassigned":
        return "bg-indigo-100 text-indigo-800"
      case "solved":
        return "bg-green-100 text-green-800"
      case "resolved":
        return "bg-emerald-100 text-emerald-800"
      case "comment_added":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            System Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          System Timeline ({allTimelineEvents.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {allTimelineEvents.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">No system timeline events yet</p>
          ) : (
            allTimelineEvents.map((event, index) => (
              <div key={event.id} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  <div className={`p-2 rounded-full ${getEventColor(event.type)}`}>{getEventIcon(event.type)}</div>
                  {index < allTimelineEvents.length - 1 && <div className="w-px h-8 bg-gray-200 mt-2"></div>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-xs">
                      {event.type.replace("_", " ").toUpperCase()}
                    </Badge>
                    <span className="text-xs text-gray-500">{getTimeAgo(event.timestamp)}</span>
                  </div>
                  <p className="text-sm text-gray-900 mb-1">{event.description}</p>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">
                        {event.performedByName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-gray-600">{event.performedByName}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
