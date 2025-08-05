"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Building2, Mail, Lock, Users, Shield, UserCheck, Eye, EyeOff } from "lucide-react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    const success = await login(email, password)

    if (success) {
      router.push("/dashboard")
    } else {
      setError("Invalid email or password")
    }

    setIsLoading(false)
  }

  const demoAccounts = {
    admin: [{ email: "hussana@company.com", name: "Madam Hussana", role: "Director" }],
    staff: [
      { email: "rashid@company.com", name: "Rashid", role: "Senior IT Specialist" },
      { email: "waqas@company.com", name: "Waqas", role: "Network Technician" },
      { email: "nabeel@company.com", name: "Nabeel", role: "Technical Support" },
      { email: "ghulam.hussain@company.com", name: "Ghulam Hussain", role: "IPTV Specialist" },
      { email: "farooq@company.com", name: "Farooq", role: "Telecom Technician" },
      { email: "sudheer@company.com", name: "Sudheer", role: "System Administrator" },
      { email: "mohsin@company.com", name: "Mohsin", role: "IT Support" },
    ],
    user: [{ email: "user@company.com", name: "John Doe", role: "Sales Executive" }],
  }

  const quickLogin = (email: string) => {
    setEmail(email)
    setPassword("demo")
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiM5QzkyQUMiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iNCIvPjwvZz48L2c+PC9zdmc+')] opacity-40"></div>

        {/* Floating Elements */}
        <div className="absolute top-20 left-20 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-20 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-40 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
          {/* Left Side - Branding */}
          <div className="hidden lg:block space-y-8 animate-fade-in">
            <div className="text-center lg:text-left">
              <div className="flex items-center justify-center lg:justify-start mb-6">
                <div className="p-4 bg-white/20 backdrop-blur-sm rounded-2xl">
                  <Building2 className="h-12 w-12 text-blue-600" />
                </div>
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
                Complaint Management
                <span className="block text-blue-600">System</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                Streamline your organization's complaint handling process with our modern, efficient platform.
              </p>

              {/* Feature Highlights */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white/30 backdrop-blur-sm rounded-xl">
                  <Shield className="h-8 w-8 text-blue-600 mb-2" />
                  <h3 className="font-semibold text-gray-900">Secure</h3>
                  <p className="text-sm text-gray-600">Role-based access control</p>
                </div>
                <div className="p-4 bg-white/30 backdrop-blur-sm rounded-xl">
                  <Users className="h-8 w-8 text-green-600 mb-2" />
                  <h3 className="font-semibold text-gray-900">Collaborative</h3>
                  <p className="text-sm text-gray-600">Team-based resolution</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="animate-slide-up">
            <Card className="glass-effect border-0 shadow-2xl">
              <CardHeader className="text-center pb-2">
                <div className="flex justify-center mb-4 lg:hidden">
                  <div className="p-3 bg-blue-100 rounded-2xl">
                    <Building2 className="h-8 w-8 text-blue-600" />
                  </div>
                </div>
                <CardTitle className="text-2xl font-bold text-gray-900">Welcome Back</CardTitle>
                <CardDescription className="text-gray-600">Sign in to access your dashboard</CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <Tabs defaultValue="login" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-6">
                    <TabsTrigger
                      value="login"
                      className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
                    >
                      Sign In
                    </TabsTrigger>
                    <TabsTrigger
                      value="demo"
                      className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
                    >
                      Demo Accounts
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="login" className="space-y-4">
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                          Email Address
                        </Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            id="email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="pl-10 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                          Password
                        </Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="pl-10 pr-10 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      {error && (
                        <Alert variant="destructive" className="animate-scale-in">
                          <AlertDescription>{error}</AlertDescription>
                        </Alert>
                      )}

                      <Button
                        type="submit"
                        className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-lg transition-all duration-200 transform hover:scale-[1.02]"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <div className="flex items-center">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Signing in...
                          </div>
                        ) : (
                          "Sign In"
                        )}
                      </Button>
                    </form>
                  </TabsContent>

                  <TabsContent value="demo" className="space-y-4">
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <Shield className="h-4 w-4 text-red-600" />
                          <h4 className="font-semibold text-gray-900">Admin Account</h4>
                        </div>
                        <div className="space-y-2">
                          {demoAccounts.admin.map((account) => (
                            <div
                              key={account.email}
                              className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100 hover:bg-red-100 transition-colors cursor-pointer"
                              onClick={() => quickLogin(account.email)}
                            >
                              <div>
                                <p className="font-medium text-gray-900">{account.name}</p>
                                <p className="text-sm text-gray-600">{account.role}</p>
                              </div>
                              <Badge variant="destructive" className="text-xs">
                                Admin
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <UserCheck className="h-4 w-4 text-blue-600" />
                          <h4 className="font-semibold text-gray-900">Staff Accounts</h4>
                        </div>
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          {demoAccounts.staff.map((account) => (
                            <div
                              key={account.email}
                              className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors cursor-pointer"
                              onClick={() => quickLogin(account.email)}
                            >
                              <div>
                                <p className="font-medium text-gray-900">{account.name}</p>
                                <p className="text-sm text-gray-600">{account.role}</p>
                              </div>
                              <Badge className="text-xs bg-blue-600">Staff</Badge>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <Users className="h-4 w-4 text-green-600" />
                          <h4 className="font-semibold text-gray-900">User Account</h4>
                        </div>
                        <div className="space-y-2">
                          {demoAccounts.user.map((account) => (
                            <div
                              key={account.email}
                              className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100 hover:bg-green-100 transition-colors cursor-pointer"
                              onClick={() => quickLogin(account.email)}
                            >
                              <div>
                                <p className="font-medium text-gray-900">{account.name}</p>
                                <p className="text-sm text-gray-600">{account.role}</p>
                              </div>
                              <Badge variant="secondary" className="text-xs bg-green-600 text-white">
                                User
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="text-center pt-4 border-t">
                        <p className="text-xs text-gray-500">
                          Click any account above to quick login • Use any password
                        </p>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  )
}
