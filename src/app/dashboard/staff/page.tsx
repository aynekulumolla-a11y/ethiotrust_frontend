"use client";

import { useEffect, useState } from "react";
import { staffAPI } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { NGOStaff } from "@/types";
import { Users, Plus, Trash2, Loader2 } from "lucide-react";

export default function StaffPage() {
  const [staff, setStaff] = useState<NGOStaff[]>([]);
  const [loading, setLoading] = useState(true);
  const [addLoading, setAddLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState("REVIEWER");

  const fetchStaff = async () => {
    try {
      const { data } = await staffAPI.list();
      setStaff(data.results || data || []);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const { data } = await staffAPI.list();
        if (!cancelled) setStaff(data.results || data || []);
      } catch {
        // handle
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setAddLoading(true);
    try {
      await staffAPI.add({ email: newEmail, staff_role: newRole });
      setSuccess("Staff member added.");
      setNewEmail("");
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
    if (!confirm("Remove this staff member?")) return;
    try {
      await staffAPI.remove(id);
      setStaff((prev) => prev.filter((s) => s.id !== id));
      setSuccess("Staff member removed.");
    } catch {
      setError("Failed to remove staff.");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-8">
        <Users className="h-6 w-6 text-emerald-600" />
        Staff Management
      </h1>

      {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 mb-4">{error}</div>}
      {success && <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 mb-4">{success}</div>}

      {/* Add Staff */}
      <Card className="mb-6">
        <CardHeader>
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Plus className="h-5 w-5 text-emerald-600" /> Add Staff Member
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="staff@example.com"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              required
              className="flex-1"
            />
            <select
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
            >
              <option value="REVIEWER">Reviewer</option>
              <option value="ACCOUNTANT">Accountant</option>
            </select>
            <Button type="submit" disabled={addLoading}>
              {addLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Add
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Staff List */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-gray-900">Current Staff</h2>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
            </div>
          ) : staff.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">No staff members yet.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {staff.map((s) => (
                <div key={s.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{s.user_name || s.user_email}</p>
                    <p className="text-xs text-gray-400">{s.user_email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="bg-blue-100 text-blue-700">{s.staff_role}</Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemove(s.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
