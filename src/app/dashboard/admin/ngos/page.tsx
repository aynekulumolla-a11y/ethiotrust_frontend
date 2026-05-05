"use client";

import { useEffect, useState } from "react";
import { adminAPI } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Building2,
  Loader2,
  Plus,
  Lock,
  Unlock,
  ShieldCheck,
  AlertTriangle,
  X,
  CheckCircle,
} from "lucide-react";

interface NGOItem {
  ngo_id: number;
  ngo_name: string;
  license_number: string;
  acso_certificate: string;
  bank_account_chapa: string;
  supported_sectors: string[];
  is_locked: boolean;
  is_active: boolean;
  office_address: string;
  admin_user: string;
  onboarded_by: string | null;
  activated_at: string | null;
}

export default function NGOManagementPage() {
  const [ngos, setNgos] = useState<NGOItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [complianceLoading, setComplianceLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    ngo_name: "",
    license_number: "",
    acso_certificate: "",
    bank_account_chapa: "",
    supported_sectors: "",
    office_address: "",
    admin_user: "",
  });

  const fetchNGOs = async () => {
    try {
      const res = await adminAPI.listNGOs();
      setNgos(res.data.results || res.data || []);
    } catch {
      /* handled */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNGOs();
  }, []);

  const handleOnboard = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setFormLoading(true);
    try {
      const payload = {
        ...form,
        supported_sectors: form.supported_sectors
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await adminAPI.onboardNGO(payload);
      setSuccess(`NGO "${form.ngo_name}" onboarded successfully!`);
      setForm({
        ngo_name: "",
        license_number: "",
        acso_certificate: "",
        bank_account_chapa: "",
        supported_sectors: "",
        office_address: "",
        admin_user: "",
      });
      setShowForm(false);
      fetchNGOs();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: Record<string, unknown> } };
      if (axiosErr.response?.data) {
        const msgs = Object.values(axiosErr.response.data).flat();
        setError(String(msgs.join(" ")));
      } else {
        setError("Failed to onboard NGO.");
      }
    } finally {
      setFormLoading(false);
    }
  };

  const handleToggleLock = async (ngo: NGOItem) => {
    setActionLoading(ngo.ngo_id);
    setError("");
    try {
      await adminAPI.toggleNGOLock(ngo.ngo_id);
      setNgos((prev) =>
        prev.map((n) =>
          n.ngo_id === ngo.ngo_id ? { ...n, is_locked: !n.is_locked } : n
        )
      );
      setSuccess(
        `${ngo.ngo_name} ${ngo.is_locked ? "unlocked" : "locked"} successfully.`
      );
    } catch {
      setError("Failed to toggle lock.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleComplianceCheck = async () => {
    setComplianceLoading(true);
    setError("");
    try {
      const { data } = await adminAPI.runComplianceCheck();
      setSuccess(
        `Compliance check completed. ${data.locked_ngos_count ?? 0} NGOs locked.`
      );
      fetchNGOs();
    } catch {
      setError("Failed to run compliance check.");
    } finally {
      setComplianceLoading(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Building2 className="h-6 w-6 text-emerald-600" />
          NGO Management
        </h1>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={handleComplianceCheck}
            disabled={complianceLoading}
            className="gap-2"
          >
            {complianceLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            Run Compliance Check
          </Button>
          <Button onClick={() => setShowForm(!showForm)} className="gap-2">
            {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showForm ? "Cancel" : "Onboard NGO"}
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 mb-4 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" />
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 mb-4 flex items-center gap-2">
          <CheckCircle className="h-4 w-4 flex-shrink-0" />
          {success}
        </div>
      )}

      {/* Onboard Form */}
      {showForm && (
        <Card className="mb-6 border-emerald-200 bg-emerald-50/30">
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Plus className="h-5 w-5 text-emerald-600" />
              Register New NGO
            </h2>
            <p className="text-sm text-gray-500">
              Fill in all required fields. The admin user will be elevated to NGO Admin role.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleOnboard} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="ngo_name"
                  label="NGO Name *"
                  placeholder="Ethiopian Red Cross Society"
                  value={form.ngo_name}
                  onChange={(e) => setForm({ ...form, ngo_name: e.target.value })}
                  required
                />
                <Input
                  id="license_number"
                  label="License Number *"
                  placeholder="NGO-2024-001"
                  value={form.license_number}
                  onChange={(e) =>
                    setForm({ ...form, license_number: e.target.value })
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="acso_certificate"
                  label="ACSO Certificate Number *"
                  placeholder="ACSO-12345"
                  value={form.acso_certificate}
                  onChange={(e) =>
                    setForm({ ...form, acso_certificate: e.target.value })
                  }
                  required
                />
                <Input
                  id="bank_account_chapa"
                  label="Chapa Sub-Account ID *"
                  placeholder="chapa_sub_xxx"
                  value={form.bank_account_chapa}
                  onChange={(e) =>
                    setForm({ ...form, bank_account_chapa: e.target.value })
                  }
                  required
                />
              </div>

              <Input
                id="supported_sectors"
                label="Supported Sectors (comma-separated)"
                placeholder="Health, Education, Disaster Relief"
                value={form.supported_sectors}
                onChange={(e) =>
                  setForm({ ...form, supported_sectors: e.target.value })
                }
              />

              <Input
                id="office_address"
                label="Office Address *"
                placeholder="Bole Sub-city, Addis Ababa"
                value={form.office_address}
                onChange={(e) =>
                  setForm({ ...form, office_address: e.target.value })
                }
                required
              />

              <Input
                id="admin_user"
                label="Admin User Email *"
                type="email"
                placeholder="admin@ngo.org"
                value={form.admin_user}
                onChange={(e) =>
                  setForm({ ...form, admin_user: e.target.value })
                }
                required
              />
              <p className="text-xs text-gray-400 -mt-2">
                This user must already be registered. They will be promoted to NGO Admin with MFA enforced.
              </p>

              <Button type="submit" disabled={formLoading} className="gap-2">
                {formLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Building2 className="h-4 w-4" />
                )}
                Register NGO
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* NGO List */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      ) : ngos.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Building2 className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No NGOs Registered</h3>
            <p className="text-gray-500 mt-1">
              Click &ldquo;Onboard NGO&rdquo; to register the first organization.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {ngos.map((ngo) => (
            <Card
              key={ngo.ngo_id}
              className={
                ngo.is_locked
                  ? "border-red-200 bg-red-50/30"
                  : "hover:border-emerald-200"
              }
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {ngo.ngo_name}
                      </h3>
                      <Badge
                        variant={
                          ngo.is_locked
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }
                      >
                        {ngo.is_locked ? "Locked" : "Active"}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 text-sm text-gray-500">
                      <p>
                        <span className="text-gray-400">License:</span>{" "}
                        {ngo.license_number}
                      </p>
                      <p>
                        <span className="text-gray-400">ACSO:</span>{" "}
                        {ngo.acso_certificate}
                      </p>
                      <p>
                        <span className="text-gray-400">Admin:</span>{" "}
                        {ngo.admin_user}
                      </p>
                      <p>
                        <span className="text-gray-400">Address:</span>{" "}
                        {ngo.office_address}
                      </p>
                      <p>
                        <span className="text-gray-400">Chapa:</span>{" "}
                        {ngo.bank_account_chapa}
                      </p>
                      {ngo.activated_at && (
                        <p>
                          <span className="text-gray-400">Activated:</span>{" "}
                          {new Date(ngo.activated_at).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    {ngo.supported_sectors && ngo.supported_sectors.length > 0 && (
                      <div className="flex gap-1.5 mt-2 flex-wrap">
                        {ngo.supported_sectors.map((s) => (
                          <Badge key={s} variant="bg-blue-50 text-blue-700" className="text-xs">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="ml-4">
                    <Button
                      variant={ngo.is_locked ? "primary" : "danger"}
                      size="sm"
                      onClick={() => handleToggleLock(ngo)}
                      disabled={actionLoading === ngo.ngo_id}
                      className="gap-1.5"
                    >
                      {actionLoading === ngo.ngo_id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : ngo.is_locked ? (
                        <Unlock className="h-3 w-3" />
                      ) : (
                        <Lock className="h-3 w-3" />
                      )}
                      {ngo.is_locked ? "Unlock" : "Lock"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
