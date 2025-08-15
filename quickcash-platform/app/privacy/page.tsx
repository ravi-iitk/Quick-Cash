"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Shield, Eye, EyeOff, Lock, Unlock, Info, CheckCircle, AlertTriangle } from "lucide-react"
import { AuthGuard } from "@/components/auth-guard"
import { useAuth } from "@/lib/auth-context"
import { usePrivacy } from "@/lib/privacy-context"
import { privacyLevels, createPublicProfile } from "@/lib/privacy-utils"
import Link from "next/link"

function PrivacyLevelCard({ level, isActive, onSelect }: { level: any; isActive: boolean; onSelect: () => void }) {
  return (
    <Card
      className={`cursor-pointer transition-all ${isActive ? "border-blue-500 bg-blue-50" : "hover:border-gray-300"}`}
      onClick={onSelect}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{level.name}</CardTitle>
          {isActive && (
            <Badge className="bg-blue-100 text-blue-800">
              <CheckCircle className="w-3 h-3 mr-1" />
              Active
            </Badge>
          )}
        </div>
        <CardDescription>{level.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            {level.settings.showCibilScore ? (
              <Eye className="w-4 h-4 text-green-600" />
            ) : (
              <EyeOff className="w-4 h-4 text-gray-400" />
            )}
            <span>CIBIL Score Range</span>
          </div>
          <div className="flex items-center gap-2">
            {level.settings.showIncomeRange ? (
              <Eye className="w-4 h-4 text-green-600" />
            ) : (
              <EyeOff className="w-4 h-4 text-gray-400" />
            )}
            <span>Income Range</span>
          </div>
          <div className="flex items-center gap-2">
            {level.settings.allowDirectContact ? (
              <Unlock className="w-4 h-4 text-green-600" />
            ) : (
              <Lock className="w-4 h-4 text-gray-400" />
            )}
            <span>Direct Contact</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function PrivacyPreview() {
  const { user } = useAuth()
  const { privacySettings } = usePrivacy()

  if (!user) return null

  const publicProfile = createPublicProfile(user, privacySettings)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="w-5 h-5" />
          Profile Preview
        </CardTitle>
        <CardDescription>This is how other users will see your profile</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <Shield className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-gray-900">
                  {publicProfile.employmentType === "Verified Professional"
                    ? "Verified Professional"
                    : `Verified ${publicProfile.employmentType}`}
                </span>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  <Shield className="w-3 h-3 mr-1" />
                  KYC Verified
                </Badge>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span>CIBIL: {publicProfile.cibilScoreRange}</span>
                <span>{publicProfile.experienceYears}+ years exp</span>
                <span>{publicProfile.industryType}</span>
              </div>
              {privacySettings.showIncomeRange && (
                <div className="text-sm text-gray-600 mt-1">Income: {publicProfile.monthlyIncomeRange}</div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Contact Email</span>
              <p className="font-medium">{publicProfile.contactInfo.email}</p>
            </div>
            <div>
              <span className="text-gray-500">Contact Phone</span>
              <p className="font-medium">{publicProfile.contactInfo.phone}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function PrivacyPage() {
  const { privacySettings, updatePrivacySettings, setPrivacyLevel } = usePrivacy()

  const currentLevel =
    Object.entries(privacyLevels).find(
      ([_, level]) => JSON.stringify(level.settings) === JSON.stringify(privacySettings),
    )?.[0] || "custom"

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Privacy Settings</h1>
                <p className="text-gray-600">Control what information you share with other users</p>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Privacy Levels */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-4">Privacy Levels</h2>
                <div className="grid md:grid-cols-3 gap-4">
                  {Object.entries(privacyLevels).map(([key, level]) => (
                    <PrivacyLevelCard
                      key={key}
                      level={level}
                      isActive={currentLevel === key}
                      onSelect={() => setPrivacyLevel(level.settings)}
                    />
                  ))}
                </div>
              </div>

              <Separator />

              {/* Custom Settings */}
              <div>
                <h2 className="text-xl font-semibold mb-4">Custom Settings</h2>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Profile Information</CardTitle>
                    <CardDescription>Choose what information to share in your public profile</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-base">Show CIBIL Score Range</Label>
                        <p className="text-sm text-gray-600">Display your credit score range to potential lenders</p>
                      </div>
                      <Switch
                        checked={privacySettings.showCibilScore}
                        onCheckedChange={(checked) => updatePrivacySettings({ showCibilScore: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-base">Show Income Range</Label>
                        <p className="text-sm text-gray-600">Display your monthly income range</p>
                      </div>
                      <Switch
                        checked={privacySettings.showIncomeRange}
                        onCheckedChange={(checked) => updatePrivacySettings({ showIncomeRange: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-base">Show Exact Experience</Label>
                        <p className="text-sm text-gray-600">Display exact years of experience vs. range</p>
                      </div>
                      <Switch
                        checked={privacySettings.showExactExperience}
                        onCheckedChange={(checked) => updatePrivacySettings({ showExactExperience: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-base">Show Industry Type</Label>
                        <p className="text-sm text-gray-600">Display your specific industry</p>
                      </div>
                      <Switch
                        checked={privacySettings.showIndustryType}
                        onCheckedChange={(checked) => updatePrivacySettings({ showIndustryType: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-base">Show Employment Type</Label>
                        <p className="text-sm text-gray-600">Display whether you're salaried or employer</p>
                      </div>
                      <Switch
                        checked={privacySettings.showEmploymentType}
                        onCheckedChange={(checked) => updatePrivacySettings({ showEmploymentType: checked })}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle className="text-lg">Contact & Communication</CardTitle>
                    <CardDescription>Control how other users can contact you</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-base">Allow Direct Contact</Label>
                        <p className="text-sm text-gray-600">
                          Show your actual contact details instead of masked versions
                        </p>
                      </div>
                      <Switch
                        checked={privacySettings.allowDirectContact}
                        onCheckedChange={(checked) => updatePrivacySettings({ allowDirectContact: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-base">Show Transaction History</Label>
                        <p className="text-sm text-gray-600">Display your lending/borrowing history to build trust</p>
                      </div>
                      <Switch
                        checked={privacySettings.showTransactionHistory}
                        onCheckedChange={(checked) => updatePrivacySettings({ showTransactionHistory: checked })}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Preview Sidebar */}
            <div className="space-y-6">
              <PrivacyPreview />

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Info className="w-5 h-5" />
                    Privacy Tips
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="flex gap-3">
                    <Shield className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">Your personal details are always protected</p>
                      <p className="text-gray-600">Name, address, PAN, and Aadhar numbers are never shared</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">KYC verification builds trust</p>
                      <p className="text-gray-600">Verified status helps you get better loan terms</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">Balance privacy with visibility</p>
                      <p className="text-gray-600">More information can lead to better matches</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
