"use client";

import { useEffect, useState } from "react";
import { staffAPI, reputationAPI } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { NGOStaff, BlacklistEntry } from "@/types";
import {
  Users,
  Plus,
  Trash2,
  Loader2,
  Shield,
  UserX,
  UserCheck,
  AlertTriangle,
  CheckCircle,
  Building2,
} from "lucide-react";

export default function StaffPage() {
  const [staff, setStaff] = useState<NGOStaff[]>([]);
  const [blacklist, setBlacklist] = useState<BlacklistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [addLoading, setAddLoading] = useState(false);
  const [blacklistLoading, setBlacklistLoading] = useState(false);
  const [pardonLoading, setPardonLoading] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState("REVIEWER");
  const [canApprove, setCanApprove] = useState(false);
  const [activeTab, setActiveTab] = useState<"staff" | "blacklist" | "ngo">("staff");
  const [blacklistForm, setBlacklistForm] = useState({ phone_number: "", reason: "" });
  const [ngoInfo, setNgoInfo] = useState<Record<string, unknown> | null>(null);

  const fetchStaff = async () => {
    try {
      const [staffRes, blRes, ngoRes] = await Promise.all([
        staffAPI.list().catch(() => ({ data: [] })),
        reputationAPI.myBlacklist().catch(() => ({ data: [] })),
        staffAPI.myNGO().catch(() => ({ data: null })),
      ]);
      setStaff(staffRes.data.results || staffRes.data || []);
      setBlacklist(blRes.data || []);
      if (ngoRes.data) setNgoInfo(ngoRes.data);
    } catch {
      /* handled */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setAddLoading(true);
    try {
      await staffAPI.add({
        user: newEmail,
        staff_role: newRole,
        can_approve: canApprove,
      });
      setSuccess(`Staff member "${newEmail}" added as ${newRole}.`);
      setNewEmail("");
      setCanApprove(false);
      fetchStaff();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: Record<string, unknown> } };
      if (axiosErr.response?.data) {
        setError(String(Object.values(axiosErr.response.data).flat().join(" ")));
      } else {
        setError("Failed to add staff.");
      }
    } finally {
      setAddLoading(false);
    }
  };

  const handleRemove = async (id: number) => {
    if (!confirm("Remove this staff member? They will be demoted to normal user."))
      return;
    try {
      await staffAPI.remove(id);
      setStaff((prev) => prev.filter((s) => s.id !== id));
      setSuccess("Staff member removed and demoted.");
    } catch {
      setError("Failed to remove staff.");
    }
  };

  const handleBlacklist = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBlacklistLoading(true);
    try {
      await staffAPI.blacklistUser(blacklistForm);
      setSuccess("User blacklisted from this NGO.");
      setBlacklistForm({ phone_number: "", reason: "" });
      fetchStaff();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: Record<string, unknown> } };
      if (axiosErr.response?.data) {
        setError(String(Object.values(axiosErr.response.data).flat().join(" ")));
      } else {
        setError("Failed to blacklist user.");
      }
    } finally {
      setBlacklistLoading(false);
    }
  };

  const handlePardon = async (phone: string) => {
    setPardonLoading(phone);
    setError("");
    try {
      await staffAPI.pardonUser({ phone_number: phone });
      setSuccess("User pardoned and removed from blacklist.");
      fetchStaff();
    } catch {
      setError("Failed to pardon user.");
    } finally {
      setPardonLoading(null);
    }
  };

  const tabs = [
    { id: "staff" as const, label: "Staff Members", icon: Users },
    { id: "blacklist" as const, label: "Blacklist", icon: UserX },
    { id: "ngo" as const, label: "My NGO", icon: Building2 },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-6">
        <Users className="h-6 w-6 text-emerald-600" />
        Staff & NGO Management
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

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      ) : (
        <>
          {/* Staff Tab */}
          {activeTab === "staff" && (
            <>
              <Card className="mb-6">
                <CardHeader>
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Plus className="h-5 w-5 text-emerald-600" /> Hire Staff Member
                  </h2>
                  <p className="text-sm text-gray-500">
                    The user must already be registered. They will be elevated to staff role with MFA enforced.
                  </p>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAdd} className="space-y-3">
                    <div className="flex flex-col sm:flex-row gap-3">
                      <Input
                        placeholder="staff@example.com"
                        type="email"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        required
                        className="flex-1"
                      />
                      <select
                        className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value)}
                      >
                        <option value="REVIEWER">Reviewer</option>
                        <option value="ACCOUNTANT">Accountant</option>
                      </select>
                      <Button type="submit" disabled={addLoading} className="gap-2">
                        {addLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Plus className="h-4 w-4" />
                        )}
                        Add
                      </Button>
                    </div>
                    <label className="flex items-center gap-2 text-sm text-gray-600">
                      <input
                        type="checkbox"
                        checked={canApprove}
                        onChange={(e) => setCanApprove(e.target.checked)}
                        className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      Can approve campaigns
                    </label>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Current Staff ({staff.length})
                  </h2>
                </CardHeader>
                <CardContent>
                  {staff.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-6">
                      No staff members yet. Use the form above to hire.
                    </p>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {staff.map((s) => (
                        <div key={s.id} className="flex items-center justify-between py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                              <Users className="h-5 w-5 text-emerald-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {s.user_name || s.user_email || String(s.user)}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <Badge
                                  variant={
                                    s.staff_role === "REVIEWER"
                                      ? "bg-blue-100 text-blue-700"
                                      : "bg-purple-100 text-purple-700"
                                  }
                                  className="text-xs"
                                >
                                  {s.staff_role}
                                </Badge>
                                {s.can_approve && (
                                  <Badge variant="bg-green-100 text-green-700" className="text-xs">
                                    Can Approve
                                  </Badge>
                                )}
                                <Badge
                                  variant={
                                    s.is_active
                                      ? "bg-green-100 text-green-700"
                                      : "bg-gray-100 text-gray-500"
                                  }
                                  className="text-xs"
                                >
                                  {s.is_active ? "Active" : "Inactive"}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleRemove(s.id)}
                            className="gap-1"
                          >
                            <Trash2 className="h-3 w-3" /> Remove
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}

          {/* Blacklist Tab */}
          {activeTab === "blacklist" && (
            <>
              <Card className="mb-6">
                <CardHeader>
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <UserX className="h-5 w-5 text-red-600" /> Blacklist User
                  </h2>
                  <p className="text-sm text-gray-500">
                    Block a user from receiving services from your NGO. If reported by 3 NGOs, they receive a global ban.
                  </p>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleBlacklist} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Input
                        placeholder="+251912345678"
                        value={blacklistForm.phone_number}
                        onChange={(e) =>
                          setBlacklistForm({ ...blacklistForm, phone_number: e.target.value })
                        }
                        required
                      />
                      <Input
                        placeholder="Reason for blacklisting..."
                        value={blacklistForm.reason}
                        onChange={(e) =>
                          setBlacklistForm({ ...blacklistForm, reason: e.target.value })
                        }
                        required
                      />
                    </div>
                    <Button
                      type="submit"
                      variant="danger"
                      disabled={blacklistLoading}
                      className="gap-2"
                    >
                      {blacklistLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <UserX className="h-4 w-4" />
                      )}
                      Blacklist User
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Blacklisted Users ({blacklist.length})
                  </h2>
                </CardHeader>
                <CardContent>
                  {blacklist.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-6">
                      No blacklisted users.
                    </p>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {blacklist.map((b) => (
                        <div key={b.phone} className="flex items-center justify-between py-4">
                          <div>
                            <p className="text-sm font-medium text-gray-900">{b.user_name}</p>
                            <p className="text-xs text-gray-400">{b.phone}</p>
                            <p className="text-xs text-red-500 mt-0.5">{b.reason}</p>
                            <p className="text-xs text-gray-400">
                              Reported by: {b.reported_by} &middot;{" "}
                              {new Date(b.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePardon(b.phone)}
                            disabled={pardonLoading === b.phone}
                            className="gap-1"
                          >
                            {pardonLoading === b.phone ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <UserCheck className="h-3 w-3" />
                            )}
                            Pardon
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}

          {/* My NGO Tab */}
          {activeTab === "ngo" && (
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-emerald-600" /> Organization Info
                </h2>
              </CardHeader>
              <CardContent>
                {ngoInfo ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {Object.entries(ngoInfo).map(([key, val]) => (
                      <div key={key}>
                        <p className="text-xs text-gray-400 capitalize">
                          {key.replace(/_/g, " ")}
                        </p>
                        <p className="text-sm font-medium text-gray-900">
                          {typeof val === "boolean"
                            ? val
                              ? "Yes"
                              : "No"
                            : Array.isArray(val)
                              ? val.join(", ")
                              : String(val ?? "—")}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 text-center py-6">
                    NGO information not available.
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
