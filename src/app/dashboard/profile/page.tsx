"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { authAPI } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { User, Fingerprint, Loader2, CheckCircle } from "lucide-react";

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
    } catch {
      setError("Failed to update profile.");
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
      setSuccess("Fayda verification submitted!");
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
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

      {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 mb-4">{error}</div>}
      {success && <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 mb-4">{success}</div>}

      {/* Profile Info */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Personal Information</h2>
            {!editing && (
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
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
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              />
              <Input
                id="phone_number"
                label="Phone Number"
                value={form.phone_number}
                onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
              />
              <div className="flex gap-2">
                <Button type="submit" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Save
                </Button>
                <Button variant="outline" type="button" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-400">Full Name</p>
                <p className="text-sm font-medium text-gray-900">{user?.full_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Email</p>
                <p className="text-sm font-medium text-gray-900">{user?.email}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Phone</p>
                <p className="text-sm font-medium text-gray-900">{user?.phone_number || "Not set"}</p>
              </div>
              <div className="flex items-center gap-2">
                <p className="text-xs text-gray-400">Trust Level:</p>
                <Badge variant="bg-emerald-100 text-emerald-700">Level {user?.trust_level}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <p className="text-xs text-gray-400">Fayda Status:</p>
                <Badge
                  variant={
                    user?.fayda_status === "VERIFIED"
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }
                >
                  {user?.fayda_status || "Not Verified"}
                </Badge>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Fayda Verification */}
      {user?.fayda_status !== "VERIFIED" && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Fingerprint className="h-5 w-5 text-emerald-600" />
              Fayda ID Verification
            </h2>
            <p className="text-sm text-gray-500">
              Upgrade to Level 2 by verifying your National Digital ID
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleFayda} className="space-y-4">
              <Input
                id="fayda_id"
                label="Fayda ID Number"
                placeholder="Enter your Fayda ID"
                value={faydaId}
                onChange={(e) => setFaydaId(e.target.value)}
                required
              />
              <Button type="submit" disabled={faydaLoading} className="gap-2">
                {faydaLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle className="h-4 w-4" />
                )}
                Verify Fayda ID
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
