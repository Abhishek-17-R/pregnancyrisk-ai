/**
 * SettingsPage — two-section settings with profile and app preferences.
 * All profile data persists to the backend.
 */

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Bell,
  Camera,
  Globe,
  Monitor,
  Settings,
  Stethoscope,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Layout } from "../components/Layout";
import { useAuth } from "../hooks/useAuth";
import type { UpdateProfilePayload } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function calculateAge(dob: string): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age >= 0 ? age : null;
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function SectionHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <h2 className="text-lg font-display font-semibold text-foreground">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const { profile, isLoading, updateProfile } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Profile section state
  const [profileForm, setProfileForm] = useState({
    name: profile?.name ?? "",
    username: profile?.username ?? "",
    phone: profile?.phone ?? "",
    dateOfBirth: profile?.dateOfBirth ?? "",
    profileImageUrl: profile?.profileImageUrl ?? "",
  });
  const [imagePreview, setImagePreview] = useState<string>(
    profile?.profileImageUrl ?? "",
  );
  const [profileSaving, setProfileSaving] = useState(false);

  // ── Preferences section state
  const [language, setLanguage] = useState("en");
  const [theme, setTheme] = useState("light");
  const [units, setUnits] = useState("metric");
  const [fontSize, setFontSize] = useState("medium");
  const [notifications, setNotifications] = useState(true);

  // Sync profile form when profile loads from backend
  useEffect(() => {
    if (profile) {
      setProfileForm({
        name: profile.name ?? "",
        username: profile.username ?? "",
        phone: profile.phone ?? "",
        dateOfBirth: profile.dateOfBirth ?? "",
        profileImageUrl: profile.profileImageUrl ?? "",
      });
      setImagePreview(profile.profileImageUrl ?? "");
    }
  }, [profile]);

  const handleImageChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        toast.error("Please select a valid image file (JPG, PNG, etc.)");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Image must be under 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        setImagePreview(dataUrl);
        setProfileForm((prev) => ({ ...prev, profileImageUrl: dataUrl }));
      };
      reader.readAsDataURL(file);
    },
    [],
  );

  const handleSaveProfile = useCallback(async () => {
    setProfileSaving(true);
    const payload: UpdateProfilePayload = {
      name: profileForm.name || undefined,
      username: profileForm.username || undefined,
      phone: profileForm.phone || undefined,
      dateOfBirth: profileForm.dateOfBirth || undefined,
      profileImageUrl: profileForm.profileImageUrl || undefined,
    };
    const success = await updateProfile(payload);
    setProfileSaving(false);
    if (success) {
      toast.success("Profile saved successfully!");
    } else {
      toast.error("Failed to save profile. Please try again.");
    }
  }, [profileForm, updateProfile]);

  const calculatedAge = calculateAge(profileForm.dateOfBirth);

  const initials = profileForm.name
    ? profileForm.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : (profile?.identifier?.charAt(0)?.toUpperCase() ?? "U");

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
        {/* Page header */}
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-2">
            <Settings className="w-7 h-7 text-primary" />
            Settings
          </h1>
          <p className="mt-1 text-muted-foreground">
            Manage your profile and app preferences.
          </p>
        </div>

        {/* ── SECTION 1: Profile ─────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="border-border shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle>
                <SectionHeader
                  icon={User}
                  title="Your Profile"
                  description="Personal information saved to your account"
                />
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Avatar upload */}
              <div className="flex items-center gap-5">
                <div className="relative">
                  <Avatar className="w-20 h-20 border-2 border-primary/30">
                    <AvatarImage src={imagePreview} alt="Profile photo" />
                    <AvatarFallback className="text-xl font-display bg-primary/10 text-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <button
                    type="button"
                    data-ocid="settings.profile_image_upload"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-primary text-primary-foreground shadow-md hover:bg-primary/90 transition-smooth"
                    aria-label="Upload profile photo"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </div>
                <div>
                  <p className="font-medium text-foreground">Profile Photo</p>
                  <p className="text-sm text-muted-foreground">
                    JPG or PNG, max 2MB
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-1 text-sm text-primary underline underline-offset-2 hover:text-primary/80 transition-colors"
                  >
                    Upload new photo
                  </button>
                </div>
              </div>

              <Separator />

              {/* Form fields */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="settings-name">Full Name</Label>
                  <Input
                    id="settings-name"
                    data-ocid="settings.name_input"
                    placeholder="Your full name"
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, name: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="settings-username">Username</Label>
                  <Input
                    id="settings-username"
                    data-ocid="settings.username_input"
                    placeholder="@username"
                    value={profileForm.username}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        username: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="settings-email">Email / Phone</Label>
                  <Input
                    id="settings-email"
                    data-ocid="settings.email_input"
                    value={profile?.identifier ?? ""}
                    readOnly
                    className="bg-muted text-muted-foreground cursor-not-allowed"
                  />
                  <p className="text-xs text-muted-foreground">
                    Login identifier — cannot be changed here
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="settings-phone">Phone Number</Label>
                  <Input
                    id="settings-phone"
                    data-ocid="settings.phone_input"
                    placeholder="+91 98765 43210"
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, phone: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="settings-dob">Date of Birth</Label>
                  <Input
                    id="settings-dob"
                    data-ocid="settings.dob_input"
                    type="date"
                    value={profileForm.dateOfBirth}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        dateOfBirth: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="settings-age">Age (auto-calculated)</Label>
                  <Input
                    id="settings-age"
                    data-ocid="settings.age_display"
                    value={
                      calculatedAge !== null ? `${calculatedAge} years` : ""
                    }
                    readOnly
                    placeholder="Set date of birth above"
                    className="bg-muted text-muted-foreground cursor-default"
                  />
                </div>
              </div>

              <Button
                data-ocid="settings.save_profile_button"
                onClick={handleSaveProfile}
                disabled={profileSaving || isLoading}
                className="w-full sm:w-auto"
              >
                {profileSaving ? "Saving…" : "Save Profile"}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* ── SECTION 2: Preferences ─────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="border-border shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle>
                <SectionHeader
                  icon={Settings}
                  title="Preferences"
                  description="Customize your app experience"
                />
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Language */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Globe className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Language
                    </p>
                    <p className="text-xs text-muted-foreground">
                      App display language
                    </p>
                  </div>
                </div>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger
                    data-ocid="settings.language_select"
                    className="w-36"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="hi">हिंदी (Hindi)</SelectItem>
                    <SelectItem value="kn">ಕನ್ನಡ (Kannada)</SelectItem>
                    <SelectItem value="te">తెలుగు (Telugu)</SelectItem>
                    <SelectItem value="ta">தமிழ் (Tamil)</SelectItem>
                    <SelectItem value="ml">മലയാളം (Malayalam)</SelectItem>
                    <SelectItem value="mr">मराठी (Marathi)</SelectItem>
                    <SelectItem value="pa">ਪੰਜਾਬੀ (Punjabi)</SelectItem>
                    <SelectItem value="bh">भोजपुरी (Bhojpuri)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              {/* Theme */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Monitor className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Theme</p>
                    <p className="text-xs text-muted-foreground">
                      Light or dark mode
                    </p>
                  </div>
                </div>
                <Select value={theme} onValueChange={setTheme}>
                  <SelectTrigger
                    data-ocid="settings.theme_select"
                    className="w-36"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              {/* Units */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Stethoscope className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Units</p>
                    <p className="text-xs text-muted-foreground">
                      Measurement system
                    </p>
                  </div>
                </div>
                <Select value={units} onValueChange={setUnits}>
                  <SelectTrigger
                    data-ocid="settings.units_select"
                    className="w-36"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="metric">Metric (kg, cm)</SelectItem>
                    <SelectItem value="imperial">Imperial (lb, in)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              {/* Font size */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground text-base font-bold leading-none">
                    A
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Font Size
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Adjust text size
                    </p>
                  </div>
                </div>
                <Select value={fontSize} onValueChange={setFontSize}>
                  <SelectTrigger
                    data-ocid="settings.font_size_select"
                    className="w-36"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              {/* Notifications */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Notifications
                    </p>
                    <p className="text-xs text-muted-foreground">
                      In-app alerts and reminders
                    </p>
                  </div>
                </div>
                <Switch
                  data-ocid="settings.notifications_toggle"
                  checked={notifications}
                  onCheckedChange={setNotifications}
                  aria-label="Toggle notifications"
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}
