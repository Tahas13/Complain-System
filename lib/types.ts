export type UserRole = "admin" | "staff" | "user"

export type ComplaintStatus = "assigned" | "in-progress" | "solved" | "resolved" | "closed" | "queued"

export type ComplaintPriority = "low" | "medium" | "high" | "urgent"

export type ComplaintNature =
  | "Internet"
  | "IPTV"
  | "Telephone"
  | "CCTV"
  | "Zoom Meeting"
  | "Computer"
  | "Printer"
  | "OAS"
  | "Intercom"
  | "PTCL Optix"
  | "Others"

export type TimelineEventType =
  | "created"
  | "assigned"
  | "status_changed"
  | "reassigned"
  | "solved"
  | "resolved"
  | "comment_added"
  | "queued"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  department: string
  designation: string
  specialization?: ComplaintNature[]
  isAvailable?: boolean
  lastResolvedAt?: Date | null
  createdAt: Date
}

// Add Staff type alias for backward compatibility
export type Staff = User

export interface Complaint {
  id: string
  userId: string
  nature: ComplaintNature
  description: string
  department: string
  designation: string
  priority: ComplaintPriority
  status: ComplaintStatus
  assignedTo?: string
  assignedBy?: string
  createdAt: Date
  updatedAt: Date
  solvedAt?: Date
  resolvedAt?: Date
  comments: Comment[]
  timeline: TimelineEvent[]
}

export interface Comment {
  id: string
  complaintId: string
  userId: string
  message: string
  createdAt: Date
}

export interface TimelineEvent {
  id: string
  complaintId: string
  type: TimelineEventType
  description: string
  performedBy: string
  performedByName: string
  timestamp: Date
  metadata?: any
}

export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  type: "complaint_assigned" | "status_update" | "complaint_resolved" | "system"
  isRead: boolean
  createdAt: Date
  relatedComplaintId?: string
}
