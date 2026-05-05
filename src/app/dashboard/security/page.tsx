"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { authAPI } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Key, Loader2 } from "lucide-react";

export default function SecurityPage() {
  const { user, refreshUser } = useAuth();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Change Password
  const [pwLoading, setPwLoading] = useState(false);
  const [pwForm, setPwForm] = useState({ old_password: "", new_password: "" });

  // MFA
  const [mfaLoading, setMfaLoading] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setPwLoading(true);
    try {
      await authAPI.changePassword(pwForm);
      setSuccess("Password changed successfully.");
      setPwForm({ old_password: "", new_password: "" });
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
      setError(axiosErr.response?.data?.error || "Failed to change password.");
    } finally {
      setPwLoading(false);
    }
  };

  const handleToggleMFA = async () => {
    setError("");
    setSuccess("");
    setMfaLoading(true);
    try {
      const enable = !user?.mfa_enabled;
      await authAPI.toggleMFA({ enable, mfa_type: "EMAIL" });
      await refreshUser();
      setSuccess(enable ? "MFA enabled." : "MFA disabled.");
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
      setError(axiosErr.response?.data?.error || "Failed to toggle MFA.");
    } finally {
      setMfaLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-8">
        <ShieldCheck className="h-6 w-6 text-emerald-600" />
        Security Settings
      </h1>

      {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 mb-4">{error}</div>}
      {success && <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 mb-4">{success}</div>}

      {/* MFA */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Multi-Factor Authentication</h2>
              <p className="text-sm text-gray-500">Add an extra layer of security</p>
            </div>
            <Badge
              variant={
                user?.mfa_enabled
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }
            >
              {user?.mfa_enabled ? "Enabled" : "Disabled"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Button
            variant={user?.mfa_enabled ? "danger" : "primary"}
            onClick={handleToggleMFA}
            disabled={mfaLoading}
          >
            {mfaLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            {user?.mfa_enabled ? "Disable MFA" : "Enable MFA"}
          </Button>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Key className="h-5 w-5 text-emerald-600" />
            Change Password
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <Input
              id="old_password"
              label="Current Password"
              type="password"
              value={pwForm.old_password}
              onChange={(e) => setPwForm({ ...pwForm, old_password: e.target.value })}
              required
            />
            <Input
              id="new_password"
              label="New Password"
              type="password"
              placeholder="Min 8 characters"
              value={pwForm.new_password}
              onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
              required
            />
            <Button type="submit" disabled={pwLoading}>
              {pwLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Change Password
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
