import type { User, Complaint, ComplaintNature, TimelineEvent, TimelineEventType, Notification } from "./types"

// Mock database - In production, replace with actual database
const users: User[] = [
  {
    id: "1",
    email: "hussana@company.com",
    name: "Madam Hussana",
    role: "admin",
    department: "Management",
    designation: "Director",
    createdAt: new Date(),
  },
  {
    id: "2",
    email: "rashid@company.com",
    name: "Rashid",
    role: "staff",
    department: "IT",
    designation: "Senior IT Specialist",
    specialization: ["CCTV", "Zoom Meeting", "Computer", "Printer"],
    isAvailable: true,
    lastResolvedAt: null,
    createdAt: new Date(),
  },
  // Internet Staff
  {
    id: "3",
    email: "waqas@company.com",
    name: "Waqas",
    role: "staff",
    department: "IT",
    designation: "Network Technician",
    specialization: ["Internet", "CCTV"],
    isAvailable: true,
    lastResolvedAt: null,
    createdAt: new Date(),
  },
  {
    id: "4",
    email: "nabeel@company.com",
    name: "Nabeel",
    role: "staff",
    department: "IT",
    designation: "Technical Support",
    specialization: ["Internet", "IPTV", "Telephone"],
    isAvailable: true,
    lastResolvedAt: null,
    createdAt: new Date(),
  },
  // IPTV Staff
  {
    id: "5",
    email: "ghulam.hussain@company.com",
    name: "Ghulam Hussain",
    role: "staff",
    department: "IT",
    designation: "IPTV Specialist",
    specialization: ["IPTV", "Zoom Meeting"],
    isAvailable: true,
    lastResolvedAt: null,
    createdAt: new Date(),
  },
  // Telephone Staff
  {
    id: "6",
    email: "farooq@company.com",
    name: "Farooq",
    role: "staff",
    department: "IT",
    designation: "Telecom Technician",
    specialization: ["Telephone", "Intercom"],
    isAvailable: true,
    lastResolvedAt: null,
    createdAt: new Date(),
  },
  // OAS/Computer/Printer Staff
  {
    id: "7",
    email: "sudheer@company.com",
    name: "Sudheer",
    role: "staff",
    department: "IT",
    designation: "System Administrator",
    specialization: ["OAS", "Computer", "Printer", "Zoom Meeting"],
    isAvailable: true,
    lastResolvedAt: null,
    createdAt: new Date(),
  },
  {
    id: "8",
    email: "mohsin@company.com",
    name: "Mohsin",
    role: "staff",
    department: "IT",
    designation: "IT Support",
    specialization: ["OAS", "Computer", "Printer", "Zoom Meeting", "Others"],
    isAvailable: true,
    lastResolvedAt: null,
    createdAt: new Date(),
  },
  // PTCL Optix Staff
  {
    id: "10",
    email: "ali@company.com",
    name: "Ali",
    role: "staff",
    department: "IT",
    designation: "Network Engineer",
    specialization: ["PTCL Optix", "Internet"],
    isAvailable: true,
    lastResolvedAt: null,
    createdAt: new Date(),
  },
  // Regular User
  {
    id: "9",
    email: "user@company.com",
    name: "John Doe",
    role: "user",
    department: "Sales",
    designation: "Sales Executive",
    createdAt: new Date(),
  },
]

const complaints: Complaint[] = []
const notifications: Notification[] = []

// Helper function to create timeline events
function createTimelineEvent(
  complaintId: string,
  type: TimelineEventType,
  description: string,
  performedBy: string,
  metadata?: any,
): TimelineEvent {
  const user = users.find((u) => u.id === performedBy)
  return {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    complaintId,
    type,
    description,
    performedBy,
    performedByName: user?.name || "System",
    timestamp: new Date(),
    metadata,
  }
}

// Helper function to create notifications
function createNotification(
  userId: string,
  title: string,
  message: string,
  type: Notification["type"],
  relatedComplaintId?: string,
): Notification {
  const notification: Notification = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    userId,
    title,
    message,
    type,
    isRead: false,
    createdAt: new Date(),
    relatedComplaintId,
  }
  notifications.push(notification)
  return notification
}

export const db = {
  users: {
    findByEmail: (email: string) => users.find((u) => u.email === email),
    findById: (id: string) => users.find((u) => u.id === id),
    getAll: () => users,
    create: (user: Omit<User, "id" | "createdAt">) => {
      const newUser: User = {
        ...user,
        id: Date.now().toString(),
        createdAt: new Date(),
      }
      users.push(newUser)
      return newUser
    },
    update: (id: string, updates: Partial<User>) => {
      const index = users.findIndex((u) => u.id === id)
      if (index !== -1) {
        users[index] = { ...users[index], ...updates }
        return users[index]
      }
      return null
    },
    getStaffBySpecialization: (nature: ComplaintNature) =>
      users.filter((u) => (u.role === "staff" || u.role === "admin") && u.specialization?.includes(nature)),
  },
  complaints: {
    create: (complaint: Omit<Complaint, "id" | "createdAt" | "updatedAt" | "comments" | "timeline">) => {
      const newComplaint: Complaint = {
        ...complaint,
        id: Date.now().toString(),
        createdAt: new Date(),
        updatedAt: new Date(),
        comments: [],
        timeline: [],
      }

      // Add creation timeline event
      const creationEvent = createTimelineEvent(
        newComplaint.id,
        "created",
        `Complaint created for ${complaint.nature} issue`,
        complaint.userId,
      )
      newComplaint.timeline.push(creationEvent)

      complaints.push(newComplaint)
      return newComplaint
    },
    findById: (id: string) => complaints.find((c) => c.id === id),
    findByUserId: (userId: string) => complaints.filter((c) => c.userId === userId),
    findByAssignedTo: (staffId: string) => complaints.filter((c) => c.assignedTo === staffId),
    getAll: () => complaints,
    update: (id: string, updates: Partial<Complaint>) => {
      const index = complaints.findIndex((c) => c.id === id)
      if (index !== -1) {
        const oldComplaint = { ...complaints[index] }
        complaints[index] = { ...complaints[index], ...updates, updatedAt: new Date() }

        // Add timeline events for status changes
        if (updates.status && updates.status !== oldComplaint.status) {
          const performedBy = updates.assignedBy || updates.assignedTo || "system"
          let description = ""
          let eventType: TimelineEventType = "status_changed"

          switch (updates.status) {
            case "assigned":
              description = `Complaint assigned to ${users.find((u) => u.id === updates.assignedTo)?.name || "staff member"}`
              eventType = "assigned"
              // Notify staff member
              if (updates.assignedTo) {
                createNotification(
                  updates.assignedTo,
                  "New Complaint Assigned",
                  `You have been assigned a new ${complaints[index].nature} complaint`,
                  "complaint_assigned",
                  id,
                )
              }
              break
            case "in-progress":
              description = "Work started on this complaint"
              // Notify user
              createNotification(
                complaints[index].userId,
                "Complaint Update",
                `Your ${complaints[index].nature} complaint is now being worked on`,
                "status_update",
                id,
              )
              break
            case "solved":
              description = "Staff member marked the complaint as solved - awaiting user confirmation"
              eventType = "solved"
              complaints[index].solvedAt = new Date()
              // Notify user
              createNotification(
                complaints[index].userId,
                "Complaint Solved",
                `Your ${complaints[index].nature} complaint has been marked as solved. Please confirm if the issue is resolved.`,
                "status_update",
                id,
              )
              break
            case "resolved":
              description = "User confirmed the issue is resolved"
              eventType = "resolved"
              complaints[index].resolvedAt = new Date()
              // Notify staff
              if (complaints[index].assignedTo) {
                createNotification(
                  complaints[index].assignedTo,
                  "Complaint Resolved",
                  `The ${complaints[index].nature} complaint has been confirmed as resolved by the user`,
                  "complaint_resolved",
                  id,
                )
              }
              break
            default:
              description = `Status changed from ${oldComplaint.status} to ${updates.status}`
          }

          const timelineEvent = createTimelineEvent(id, eventType, description, performedBy, {
            oldValue: oldComplaint.status,
            newValue: updates.status,
          })
          complaints[index].timeline.push(timelineEvent)
        }

        // Add timeline event for reassignment
        if (updates.assignedTo && updates.assignedTo !== oldComplaint.assignedTo && updates.assignedBy) {
          const oldAssignee = users.find((u) => u.id === oldComplaint.assignedTo)
          const newAssignee = users.find((u) => u.id === updates.assignedTo)

          const reassignEvent = createTimelineEvent(
            id,
            "reassigned",
            `Complaint reassigned from ${oldAssignee?.name || "unassigned"} to ${newAssignee?.name || "unknown"}`,
            updates.assignedBy,
            {
              oldAssignee: oldComplaint.assignedTo,
              newAssignee: updates.assignedTo,
              oldAssigneeName: oldAssignee?.name,
              newAssigneeName: newAssignee?.name,
            },
          )
          complaints[index].timeline.push(reassignEvent)

          // Notify new assignee
          if (updates.assignedTo) {
            createNotification(
              updates.assignedTo,
              "Complaint Reassigned",
              `A ${complaints[index].nature} complaint has been reassigned to you`,
              "complaint_assigned",
              id,
            )
          }
        }

        return complaints[index]
      }
      return null
    },
    addTimelineEvent: (complaintId: string, event: Omit<TimelineEvent, "id" | "complaintId">) => {
      const complaint = complaints.find((c) => c.id === complaintId)
      if (complaint) {
        const timelineEvent: TimelineEvent = {
          ...event,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          complaintId,
        }
        complaint.timeline.push(timelineEvent)
        return timelineEvent
      }
      return null
    },
  },
  notifications: {
    findByUserId: (userId: string) =>
      notifications
        .filter((n) => n.userId === userId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    markAsRead: (id: string) => {
      const notification = notifications.find((n) => n.id === id)
      if (notification) {
        notification.isRead = true
        return notification
      }
      return null
    },
    markAllAsRead: (userId: string) => {
      notifications.filter((n) => n.userId === userId).forEach((n) => (n.isRead = true))
    },
    getUnreadCount: (userId: string) => notifications.filter((n) => n.userId === userId && !n.isRead).length,
  },
}
