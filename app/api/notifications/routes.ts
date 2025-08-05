import { type NextRequest, NextResponse } from "next/server"

// Mock notifications data - in a real app, this would come from a database
const mockNotifications = [
  {
    id: "1",
    userId: "1",
    type: "complaint_assigned",
    title: "Complaint Assigned",
    message: "Your IT Support complaint has been assigned to John Smith",
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
    metadata: {
      complaintId: "1",
      status: "assigned",
    },
  },
  {
    id: "2",
    userId: "1",
    type: "complaint_updated",
    title: "Complaint Updated",
    message: "Your HR complaint status has been updated to In Progress",
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
    metadata: {
      complaintId: "2",
      status: "in-progress",
    },
  },
  {
    id: "3",
    userId: "1",
    type: "complaint_resolved",
    title: "Complaint Resolved",
    message: "Your Facilities complaint has been marked as solved. Please confirm if the issue is resolved.",
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    metadata: {
      complaintId: "3",
      status: "solved",
    },
  },
  {
    id: "4",
    userId: "1",
    type: "system",
    title: "System Update",
    message: "The complaint management system has been updated with new features",
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
  },
]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    // Filter notifications for the specific user
    const userNotifications = mockNotifications.filter((n) => n.userId === userId)

    return NextResponse.json({
      notifications: userNotifications,
      unreadCount: userNotifications.filter((n) => !n.isRead).length,
    })
  } catch (error) {
    console.error("Error fetching notifications:", error)
    return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 })
  }
}
