"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { authAPI } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck,
  Key,
  Loader2,
  Smartphone,
  Mail,
  AlertTriangle,
  CheckCircle,
  LogOut,
  Copy,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function SecurityPage() {
  const { user, refreshUser, logout } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Change Password
  const [pwLoading, setPwLoading] = useState(false);
  const [pwForm, setPwForm] = useState({
    old_password: "",
    new_password: "",
    confirm_password: "",
  });

  // MFA
  const [mfaLoading, setMfaLoading] = useState(false);
  const [mfaStep, setMfaStep] = useState<"idle" | "verify" | "totp_setup">("idle");
  const [mfaType, setMfaType] = useState<"EMAIL" | "TOTP">("EMAIL");
  const [verifyCode, setVerifyCode] = useState("");
  const [totpUri, setTotpUri] = useState("");
  const [totpSecret, setTotpSecret] = useState("");

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (pwForm.new_password !== pwForm.confirm_password) {
      setError("New passwords do not match.");
      return;
    }

    if (pwForm.new_password.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    setPwLoading(true);
    try {
      await authAPI.changePassword({
        old_password: pwForm.old_password,
        new_password: pwForm.new_password,
      });
      setSuccess("Password changed successfully.");
      setPwForm({ old_password: "", new_password: "", confirm_password: "" });
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { error?: string; detail?: string } };
      };
      setError(
        axiosErr.response?.data?.error ||
          axiosErr.response?.data?.detail ||
          "Failed to change password."
      );
    } finally {
      setPwLoading(false);
    }
  };

  const handleToggleMFA = async () => {
    setError("");
    setSuccess("");
    setMfaLoading(true);

    const enable = !user?.mfa_enabled;
    try {
      const { data } = await authAPI.toggleMFA({
        enable,
        mfa_type: enable ? mfaType : "EMAIL",
      });

      if (data.status === "pending" && data.mfa_type === "TOTP") {
        setTotpUri(data.otp_uri || "");
        setTotpSecret(data.mfa_secret || "");
        setMfaStep("totp_setup");
      } else if (data.status === "verification_required") {
        setMfaStep("verify");
      } else {
        await refreshUser();
        setSuccess(data.message || (enable ? "MFA enabled." : "MFA disabled."));
        setMfaStep("idle");
      }
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { error?: string; status?: string; code?: string } };
      };
      if (axiosErr.response?.data?.code === "verification_required") {
        setMfaStep("verify");
      } else {
        setError(axiosErr.response?.data?.error || "Failed to toggle MFA.");
      }
    } finally {
      setMfaLoading(false);
    }
  };

  const handleConfirmMFA = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMfaLoading(true);
    try {
      const { data } = await authAPI.confirmMFASetup({ code: verifyCode });
      await refreshUser();
      setSuccess(data.message || "MFA setup confirmed!");
      setMfaStep("idle");
      setVerifyCode("");
      setTotpUri("");
      setTotpSecret("");
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { error?: string } };
      };
      setError(axiosErr.response?.data?.error || "Invalid verification code.");
    } finally {
      setMfaLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/auth/login");
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setSuccess("Copied to clipboard!");
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-8">
        <ShieldCheck className="h-6 w-6 text-emerald-600" />
        Security Settings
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

      {/* MFA */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Multi-Factor Authentication
              </h2>
              <p className="text-sm text-gray-500">
                {user?.is_staff
                  ? "MFA is mandatory for staff members"
                  : "Add an extra layer of security to your account"}
              </p>
            </div>
            <Badge
              variant={
                user?.mfa_enabled
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }
            >
              {user?.mfa_enabled
                ? `${user.mfa_type || "EMAIL"} Enabled`
                : "Disabled"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {mfaStep === "idle" && (
            <div className="space-y-4">
              {!user?.mfa_enabled && (
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setMfaType("EMAIL")}
                    className={`flex-1 p-4 rounded-xl border-2 text-left transition-all ${
                      mfaType === "EMAIL"
                        ? "border-emerald-500 bg-emerald-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Mail className="h-5 w-5 text-emerald-600 mb-2" />
                    <p className="font-medium text-gray-900 text-sm">Email OTP</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Receive codes via email
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMfaType("TOTP")}
                    className={`flex-1 p-4 rounded-xl border-2 text-left transition-all ${
                      mfaType === "TOTP"
                        ? "border-emerald-500 bg-emerald-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Smartphone className="h-5 w-5 text-blue-600 mb-2" />
                    <p className="font-medium text-gray-900 text-sm">
                      Authenticator App
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Google Authenticator, Authy
                    </p>
                  </button>
                </div>
              )}
              <Button
                variant={user?.mfa_enabled ? "danger" : "primary"}
                onClick={handleToggleMFA}
                disabled={mfaLoading}
                className="gap-2"
              >
                {mfaLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                {user?.mfa_enabled ? "Disable MFA" : `Enable ${mfaType} MFA`}
              </Button>
            </div>
          )}

          {mfaStep === "totp_setup" && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <h3 className="font-medium text-blue-800 mb-2">
                  Setup Authenticator App
                </h3>
                <p className="text-sm text-blue-700 mb-3">
                  Scan this QR code with your authenticator app or manually enter
                  the secret key.
                </p>
                {totpUri && (
                  <div className="bg-white p-4 rounded-lg border border-blue-100 text-center mb-3">
                    <p className="text-xs text-gray-400 mb-2">
                      Copy this URI into your authenticator:
                    </p>
                    <code className="text-xs text-gray-700 break-all">
                      {totpUri}
                    </code>
                  </div>
                )}
                {totpSecret && (
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-gray-600">
                      Secret: <code className="font-mono">{totpSecret}</code>
                    </p>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(totpSecret)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
              <form onSubmit={handleConfirmMFA} className="space-y-3">
                <Input
                  id="totp_code"
                  label="Enter 6-digit code from your app"
                  placeholder="123456"
                  maxLength={6}
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                  required
                />
                <div className="flex gap-2">
                  <Button type="submit" disabled={mfaLoading} className="gap-2">
                    {mfaLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle className="h-4 w-4" />
                    )}
                    Verify & Enable
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setMfaStep("idle");
                      setVerifyCode("");
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          )}

          {mfaStep === "verify" && (
            <form onSubmit={handleConfirmMFA} className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="text-sm text-amber-700">
                  A verification code has been sent to your email. Enter it below
                  to complete MFA setup.
                </p>
              </div>
              <Input
                id="email_code"
                label="Verification Code"
                placeholder="123456"
                maxLength={6}
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value)}
                required
              />
              <div className="flex gap-2">
                <Button type="submit" disabled={mfaLoading} className="gap-2">
                  {mfaLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle className="h-4 w-4" />
                  )}
                  Confirm
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setMfaStep("idle");
                    setVerifyCode("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card className="mb-6">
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
              onChange={(e) =>
                setPwForm({ ...pwForm, old_password: e.target.value })
              }
              required
            />
            <Input
              id="new_password"
              label="New Password"
              type="password"
              placeholder="Min 8 characters"
              value={pwForm.new_password}
              onChange={(e) =>
                setPwForm({ ...pwForm, new_password: e.target.value })
              }
              required
            />
            <Input
              id="confirm_password"
              label="Confirm New Password"
              type="password"
              placeholder="Repeat new password"
              value={pwForm.confirm_password}
              onChange={(e) =>
                setPwForm({ ...pwForm, confirm_password: e.target.value })
              }
              required
            />
            <Button type="submit" disabled={pwLoading} className="gap-2">
              {pwLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Key className="h-4 w-4" />
              )}
              Change Password
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Logout */}
      <Card className="border-red-100">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900">Sign Out</h3>
              <p className="text-sm text-gray-500">
                End your session and return to login
              </p>
            </div>
            <Button variant="danger" onClick={handleLogout} className="gap-2">
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
