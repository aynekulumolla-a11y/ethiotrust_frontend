"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { authAPI } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Fingerprint,
  Loader2,
  CheckCircle,
  AlertTriangle,
  Mail,
  Phone,
  Shield,
  Sparkles,
} from "lucide-react";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [faydaLoading, setFaydaLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    phone_number: user?.phone_number || "",
  });
  const [faydaId, setFaydaId] = useState("");

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      await authAPI.updateProfile(form);
      await refreshUser();
      setSuccess("Profile updated successfully.");
      setEditing(false);
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { error?: string } };
      };
      setError(axiosErr.response?.data?.error || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleFayda = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setFaydaLoading(true);
    try {
      await authAPI.upgradeFayda({ fayda_id: faydaId });
      await refreshUser();
      setSuccess("Fayda ID verification submitted successfully!");
      setFaydaId("");
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { error?: string } };
      };
      setError(axiosErr.response?.data?.error || "Fayda verification failed.");
    } finally {
      setFaydaLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-8">
        <User className="h-6 w-6 text-emerald-600" />
        My Profile
      </h1>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 mb-4 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" /> {error}
        </div>
      )}
      {success && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 mb-4 flex items-center gap-2">
          <CheckCircle className="h-4 w-4 flex-shrink-0" /> {success}
        </div>
      )}

      {/* Profile Header */}
      <Card className="mb-6 bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
              <span className="text-2xl font-bold text-white">
                {user?.full_name?.charAt(0)?.toUpperCase() || "U"}
              </span>
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900">
                {user?.full_name || "User"}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <Badge
                  variant={
                    user?.trust_level === 2
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                  }
                >
                  <Shield className="h-3 w-3 mr-1" />
                  Trust Level {user?.trust_level || 1}
                </Badge>
                {user?.mfa_enabled && (
                  <Badge variant="bg-blue-100 text-blue-700">
                    MFA {user.mfa_type || "EMAIL"}
                  </Badge>
                )}
                {user?.is_staff && (
                  <Badge variant="bg-purple-100 text-purple-700">Staff</Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Information */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Personal Information
            </h2>
            {!editing && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditing(true)}
              >
                Edit
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {editing ? (
            <form onSubmit={handleUpdate} className="space-y-4">
              <Input
                id="full_name"
                label="Full Name"
                value={form.full_name}
                onChange={(e) =>
                  setForm({ ...form, full_name: e.target.value })
                }
              />
              <Input
                id="phone_number"
                label="Phone Number"
                placeholder="+251912345678"
                value={form.phone_number}
                onChange={(e) =>
                  setForm({ ...form, phone_number: e.target.value })
                }
              />
              <div className="flex gap-2">
                <Button type="submit" disabled={loading} className="gap-2">
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle className="h-4 w-4" />
                  )}
                  Save Changes
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setEditing(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <User className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-400">Full Name</p>
                  <p className="text-sm font-medium text-gray-900">
                    {user?.full_name || "Not set"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Mail className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-400">Email</p>
                  <p className="text-sm font-medium text-gray-900">
                    {user?.email}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Phone className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-400">Phone Number</p>
                  <p className="text-sm font-medium text-gray-900">
                    {user?.phone_number || "Not set"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Sparkles className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-400">Auth Provider</p>
                  <p className="text-sm font-medium text-gray-900 capitalize">
                    {user?.auth_provider || "Local"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Fayda Verification */}
      <Card
        className={
          user?.trust_level === 2
            ? "border-green-200 bg-green-50/30"
            : "border-amber-200 bg-amber-50/30"
        }
      >
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Fingerprint className="h-5 w-5 text-emerald-600" />
                Fayda ID Verification
              </h2>
              <p className="text-sm text-gray-500">
                {user?.trust_level === 2
                  ? "Your identity has been verified"
                  : "Upgrade to Level 2 to create campaigns and unlock full features"}
              </p>
            </div>
            <Badge
              variant={
                user?.fayda_status === "VERIFIED"
                  ? "bg-green-100 text-green-700"
                  : user?.fayda_status === "PENDING"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-gray-100 text-gray-500"
              }
            >
              {user?.fayda_status || "Not Verified"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {user?.trust_level === 2 ? (
            <div className="flex items-center gap-2 text-green-700 text-sm">
              <CheckCircle className="h-5 w-5" />
              <span>
                Your Fayda ID ({user.fayda_id}) has been verified. You have full
                platform access.
              </span>
            </div>
          ) : (
            <form onSubmit={handleFayda} className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700">
                <p className="font-medium mb-1">Why verify?</p>
                <ul className="list-disc list-inside space-y-0.5">
                  <li>Create fundraising campaigns</li>
                  <li>Make donations above threshold amounts</li>
                  <li>Access full transparency features</li>
                  <li>Build trust with donors and NGOs</li>
                </ul>
              </div>
              <Input
                id="fayda_id"
                label="Fayda ID Number"
                placeholder="Enter your National Digital ID"
                value={faydaId}
                onChange={(e) => setFaydaId(e.target.value)}
                required
              />
              <Button type="submit" disabled={faydaLoading} className="gap-2">
                {faydaLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Fingerprint className="h-4 w-4" />
                )}
                Verify Fayda ID
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
