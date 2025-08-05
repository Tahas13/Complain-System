import { NextResponse } from "next/server"
import { db } from "@/lib/database"

export async function GET() {
  try {
    const staff = db.users.getAll().filter((u) => u.role === "staff" || (u.role === "admin" && u.specialization))

    return NextResponse.json({ staff })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch staff" }, { status: 500 })
  }
}
