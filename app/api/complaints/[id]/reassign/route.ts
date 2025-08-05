import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { newAssigneeId, assignedBy } = await request.json()

    const complaint = db.complaints.findById(params.id)
    if (!complaint) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 })
    }

    const newAssignee = db.users.findById(newAssigneeId)
    if (!newAssignee) {
      return NextResponse.json({ error: "Staff member not found" }, { status: 404 })
    }

    // Check if new assignee can handle this complaint type
    if (!newAssignee.specialization?.includes(complaint.nature)) {
      return NextResponse.json(
        {
          error: `${newAssignee.name} is not specialized in ${complaint.nature}`,
        },
        { status: 400 },
      )
    }

    // Check if new assignee is available
    const activeComplaints = db.complaints
      .findByAssignedTo(newAssigneeId)
      .filter((c) => c.status === "assigned" || c.status === "in-progress")

    const newStatus = activeComplaints.length === 0 ? "assigned" : "queued"

    const updatedComplaint = db.complaints.update(params.id, {
      assignedTo: newAssigneeId,
      assignedBy,
      status: newStatus,
    })

    return NextResponse.json({
      complaint: updatedComplaint,
      message: `Complaint ${newStatus === "assigned" ? "assigned" : "queued"} to ${newAssignee.name}`,
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to reassign complaint" }, { status: 500 })
  }
}
