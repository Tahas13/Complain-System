import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const updates = await request.json()
    const complaint = db.complaints.update(params.id, updates)

    if (!complaint) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 })
    }

    // If complaint is resolved, update staff's lastResolvedAt and check for queued complaints
    if (updates.status === "resolved" && complaint.assignedTo) {
      // Update staff's lastResolvedAt timestamp
      db.users.update(complaint.assignedTo, {
        lastResolvedAt: new Date(),
      })

      // Check for queued complaints for this staff member
      const queuedComplaints = db.complaints
        .getAll()
        .filter((c) => c.assignedTo === complaint.assignedTo && c.status === "queued" && c.id !== complaint.id)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())

      // Assign the next queued complaint to this staff member
      if (queuedComplaints.length > 0) {
        const nextComplaint = queuedComplaints[0]
        db.complaints.update(nextComplaint.id, {
          status: "assigned",
        })
      }
    }

    return NextResponse.json({ complaint })
  } catch (error) {
    return NextResponse.json({ error: "Failed to update complaint" }, { status: 500 })
  }
}
