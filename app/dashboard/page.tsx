"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import UserDashboard from "@/components/user-dashboard"
import StaffDashboard from "@/components/staff-dashboard"
import AdminDashboard from "@/components/admin-dashboard"
import { Loader2 } from "lucide-react"

export default function DashboardPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  switch (user.role) {
    case "admin":
      return <AdminDashboard />
    case "staff":
      return <StaffDashboard />
    default:
      return <UserDashboard />
  }
}
