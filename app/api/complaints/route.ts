import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"
import type { ComplaintNature } from "@/lib/types"

// Enhanced auto-assignment logic - assign to staff who resolved their last issue earliest
function assignComplaintToStaff(nature: ComplaintNature) {
  const availableStaff = db.users.getStaffBySpecialization(nature)

  if (availableStaff.length === 0) {
    return null // No available staff
  }

  // Get current workload for each staff member
  const staffWorkloads = availableStaff.map((staff) => {
    const activeComplaints = db.complaints
      .findByAssignedTo(staff.id)
      .filter((c) => c.status === "assigned" || c.status === "pending" || c.status === "in-progress")

    return {
      staff,
      currentLoad: activeComplaints.length,
      isAvailable: activeComplaints.length === 0,
      lastResolvedAt: staff.lastResolvedAt,
    }
  })

  // First, get all free staff
  const freeStaff = staffWorkloads.filter((s) => s.isAvailable)

  if (freeStaff.length > 0) {
    if (freeStaff.length === 1) {
      return freeStaff[0].staff
    }

    // If multiple free staff, assign to the one who resolved their last issue earliest
    // (or never resolved any issue - null lastResolvedAt comes first)
    freeStaff.sort((a, b) => {
      if (!a.lastResolvedAt && !b.lastResolvedAt) return 0
      if (!a.lastResolvedAt) return -1
      if (!b.lastResolvedAt) return 1
      return new Date(a.lastResolvedAt).getTime() - new Date(b.lastResolvedAt).getTime()
    })

    return freeStaff[0].staff
  }

  // If no free staff, assign to least busy
  staffWorkloads.sort((a, b) => a.currentLoad - b.currentLoad)
  return staffWorkloads[0].staff
}

export async function POST(request: NextRequest) {
  try {
    const complaintData = await request.json()

    // Create the complaint
    const complaint = db.complaints.create({
      ...complaintData,
      status: "assigned",
    })

    // Auto-assign to available staff
    const assignedStaff = assignComplaintToStaff(complaintData.nature)

    if (assignedStaff) {
      const updatedComplaint = db.complaints.update(complaint.id, {
        assignedTo: assignedStaff.id,
        status: "assigned",
        assignedBy: "system",
      })

      return NextResponse.json({
        complaint: updatedComplaint,
        message: `Complaint assigned to ${assignedStaff.name}`,
      })
    }

    return NextResponse.json({
      complaint,
      message: "Complaint submitted. No available staff found for this issue type.",
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to submit complaint" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get("userId")
  const assignedTo = searchParams.get("assignedTo")

  try {
    let complaints

    if (userId) {
      complaints = db.complaints.findByUserId(userId)
    } else if (assignedTo) {
      complaints = db.complaints.findByAssignedTo(assignedTo)
    } else {
      complaints = db.complaints.getAll()
    }

    return NextResponse.json({ complaints })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch complaints" }, { status: 500 })
  }
}
