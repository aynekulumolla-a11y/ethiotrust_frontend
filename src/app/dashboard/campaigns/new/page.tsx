"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { campaignAPI } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { CampaignCategory, CategoryRequirement } from "@/types";
import {
  Plus,
  Loader2,
  ArrowLeft,
  Upload,
  FileText,
  AlertTriangle,
  CheckCircle,
  Info,
  X,
} from "lucide-react";
import Link from "next/link";

interface EvidenceFile {
  file: File;
  requirementId: string;
}

export default function CreateCampaignPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<CampaignCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<CampaignCategory | null>(null);
  const [requirements, setRequirements] = useState<CategoryRequirement[]>([]);
  const [loading, setLoading] = useState(false);
  const [catLoading, setCatLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    goal_amount: "",
    end_date: "",
    category: "",
    ngo: "",
  });
  const [evidences, setEvidences] = useState<EvidenceFile[]>([]);

  useEffect(() => {
    campaignAPI
      .categories()
      .then((res) => setCategories(res.data.results || res.data || []))
      .catch(() => {});
  }, []);

  const handleCategoryChange = async (catId: string) => {
    setForm({ ...form, category: catId });
    setRequirements([]);
    setSelectedCategory(null);

    if (!catId) return;

    setCatLoading(true);
    try {
      const { data } = await campaignAPI.categoryDetail(Number(catId));
      setSelectedCategory(data);
      setRequirements(data.requirements || []);
    } catch {
      const cat = categories.find((c) => String(c.id) === catId);
      if (cat) {
        setSelectedCategory(cat);
        setRequirements(cat.requirements || []);
      }
    } finally {
      setCatLoading(false);
    }
  };

  const handleFileUpload = (reqId: string, file: File) => {
    setEvidences((prev) => {
      const filtered = prev.filter((e) => e.requirementId !== reqId);
      return [...filtered, { file, requirementId: reqId }];
    });
  };

  const removeEvidence = (reqId: string) => {
    setEvidences((prev) => prev.filter((e) => e.requirementId !== reqId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const mandatoryReqs = requirements.filter((r) => r.is_mandatory);
    const missingMandatory = mandatoryReqs.filter(
      (r) => !evidences.find((e) => e.requirementId === String(r.id))
    );
    if (missingMandatory.length > 0) {
      setError(
        `Missing mandatory documents: ${missingMandatory.map((r) => r.document_name).join(", ")}`
      );
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("goal_amount", form.goal_amount);
      formData.append("end_date", form.end_date);
      formData.append("category", form.category);
      formData.append("ngo", form.ngo);

      evidences.forEach((ev) => {
        formData.append("evidences_files[]", ev.file);
        formData.append("evidences_requirements[]", ev.requirementId);
      });

      await campaignAPI.create(formData);
      router.push("/dashboard/campaigns/");
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: Record<string, unknown> };
      };
      if (axiosErr.response?.data) {
        const msgs = Object.values(axiosErr.response.data).flat();
        setError(String(msgs.join(" ")));
      } else {
        setError("Failed to create campaign.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Link
        href="/dashboard/campaigns/"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-emerald-600 mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Campaigns
      </Link>

      <Card>
        <CardHeader>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Plus className="h-5 w-5 text-emerald-600" />
            Create New Campaign
          </h1>
          <p className="text-sm text-gray-500">
            Fill in the details to start a new fundraising campaign. You need Trust Level 2 (Fayda verified) to create campaigns.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 flex-shrink-0" /> {error}
              </div>
            )}

            <Input
              id="title"
              label="Campaign Title *"
              placeholder="Help build a school in Adama"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Description *
              </label>
              <textarea
                id="description"
                rows={5}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="Describe your campaign in detail..."
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="goal_amount"
                label="Goal Amount (ETB) *"
                type="number"
                placeholder="50000"
                value={form.goal_amount}
                onChange={(e) =>
                  setForm({ ...form, goal_amount: e.target.value })
                }
                required
              />
              <Input
                id="end_date"
                label="End Date *"
                type="datetime-local"
                value={form.end_date}
                onChange={(e) =>
                  setForm({ ...form, end_date: e.target.value })
                }
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="category"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Category *
                </label>
                <select
                  id="category"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
                  value={form.category}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={String(cat.id)}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {selectedCategory?.description && (
                  <p className="text-xs text-gray-400 mt-1 flex items-start gap-1">
                    <Info className="h-3 w-3 mt-0.5 flex-shrink-0" />
                    {selectedCategory.description}
                  </p>
                )}
              </div>

              <Input
                id="ngo"
                label="NGO ID *"
                type="number"
                placeholder="Organization identifier"
                value={form.ngo}
                onChange={(e) => setForm({ ...form, ngo: e.target.value })}
                required
              />
            </div>

            {/* Category Requirements */}
            {catLoading && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading requirements...
              </div>
            )}

            {requirements.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-emerald-600" />
                  <h3 className="text-sm font-semibold text-gray-900">
                    Required Documents
                  </h3>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700">
                  Upload documents that meet each requirement. Mandatory items are marked with *.
                </div>
                <div className="space-y-3">
                  {requirements.map((req) => {
                    const uploaded = evidences.find(
                      (e) => e.requirementId === String(req.id)
                    );
                    return (
                      <div
                        key={req.id}
                        className={`p-4 border rounded-lg ${
                          uploaded
                            ? "border-green-200 bg-green-50/50"
                            : req.is_mandatory
                              ? "border-amber-200 bg-amber-50/30"
                              : "border-gray-200"
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium text-gray-900">
                                {req.document_name}
                              </p>
                              {req.is_mandatory ? (
                                <Badge
                                  variant="bg-red-100 text-red-700"
                                  className="text-xs"
                                >
                                  Required
                                </Badge>
                              ) : (
                                <Badge
                                  variant="bg-gray-100 text-gray-500"
                                  className="text-xs"
                                >
                                  Optional
                                </Badge>
                              )}
                            </div>
                            {req.description && (
                              <p className="text-xs text-gray-500 mt-0.5">
                                {req.description}
                              </p>
                            )}
                          </div>
                          {uploaded && (
                            <button
                              type="button"
                              onClick={() => removeEvidence(String(req.id))}
                              className="text-gray-400 hover:text-red-500"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        {uploaded ? (
                          <div className="flex items-center gap-2 text-sm text-green-700">
                            <CheckCircle className="h-4 w-4" />
                            {uploaded.file.name}
                          </div>
                        ) : (
                          <label className="flex items-center gap-2 cursor-pointer text-sm text-emerald-600 hover:text-emerald-700">
                            <Upload className="h-4 w-4" />
                            Upload document
                            <input
                              type="file"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleFileUpload(String(req.id), file);
                              }}
                            />
                          </label>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Additional Evidence */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Additional Evidence Documents
              </label>
              <input
                type="file"
                multiple
                onChange={(e) => {
                  const selected = Array.from(e.target.files || []);
                  selected.forEach((file) => {
                    const id = `extra_${Date.now()}_${file.name}`;
                    setEvidences((prev) => [
                      ...prev,
                      { file, requirementId: id },
                    ]);
                  });
                }}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
              />
              <p className="text-xs text-gray-400 mt-1">
                Upload any additional supporting documents beyond the required ones.
              </p>
            </div>

            <Button type="submit" className="w-full gap-2" disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Create Campaign
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
