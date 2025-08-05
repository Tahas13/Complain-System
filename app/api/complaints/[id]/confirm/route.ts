import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { confirmed, userId, reason } = await request.json()

    const complaint = db.complaints.findById(params.id)
    if (!complaint) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 })
    }

    if (complaint.userId !== userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    if (complaint.status !== "solved") {
      return NextResponse.json({ error: "Complaint is not in solved state" }, { status: 400 })
    }

    if (confirmed) {
      // User confirms the issue is resolved
      const updatedComplaint = db.complaints.update(params.id, {
        status: "resolved",
        resolvedAt: new Date(),
      })

      // Update staff's lastResolvedAt timestamp
      if (complaint.assignedTo) {
        db.users.update(complaint.assignedTo, {
          lastResolvedAt: new Date(),
        })
      }

      return NextResponse.json({
        complaint: updatedComplaint,
        message: "Thank you for confirming! Your complaint has been marked as resolved.",
      })
    } else {
      // User rejects the solution - send back to in-progress
      const updatedComplaint = db.complaints.update(params.id, {
        status: "in-progress",
      })

      // Add timeline event for rejection
      db.complaints.addTimelineEvent(params.id, {
        type: "rejected",
        description: `User rejected the solution${reason ? `: ${reason}` : ""}`,
        performedBy: userId,
        performedByName: db.users.findById(userId)?.name || "User",
        timestamp: new Date(),
        metadata: { reason },
      })

      return NextResponse.json({
        complaint: updatedComplaint,
        message: "We understand the issue isn't fully resolved. Our team will continue working on it.",
      })
    }
  } catch (error) {
    return NextResponse.json({ error: "Failed to process confirmation" }, { status: 500 })
  }
}
