"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { campaignAPI } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CampaignCategory } from "@/types";
import { Plus, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function CreateCampaignPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<CampaignCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    goal_amount: "",
    end_date: "",
    category: "",
    ngo: "",
  });
  const [files, setFiles] = useState<File[]>([]);
  const [reqIds, setReqIds] = useState<string[]>([]);

  useEffect(() => {
    campaignAPI
      .categories()
      .then((res) => setCategories(res.data.results || res.data || []))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("goal_amount", form.goal_amount);
      formData.append("end_date", form.end_date);
      formData.append("category", form.category);
      formData.append("ngo", form.ngo);

      files.forEach((file) => formData.append("evidences_files[]", file));
      reqIds.forEach((id) => formData.append("evidences_requirements[]", id));

      await campaignAPI.create(formData);
      router.push("/dashboard/campaigns");
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: Record<string, unknown> } };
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
        href="/dashboard/campaigns"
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
            Fill in the details to start a new fundraising campaign
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                {error}
              </div>
            )}

            <Input
              id="title"
              label="Campaign Title"
              placeholder="Help build a school in Adama"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                id="description"
                rows={5}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="Describe your campaign in detail..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="goal_amount"
                label="Goal Amount (ETB)"
                type="number"
                placeholder="50000"
                value={form.goal_amount}
                onChange={(e) => setForm({ ...form, goal_amount: e.target.value })}
                required
              />

              <Input
                id="end_date"
                label="End Date"
                type="datetime-local"
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  id="category"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={String(cat.id)}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                id="ngo"
                label="NGO ID"
                type="number"
                placeholder="NGO identifier"
                value={form.ngo}
                onChange={(e) => setForm({ ...form, ngo: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Evidence Documents
              </label>
              <input
                type="file"
                multiple
                onChange={(e) => {
                  const selected = Array.from(e.target.files || []);
                  setFiles(selected);
                }}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
              />
              {files.length > 0 && (
                <div className="mt-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Requirement IDs (comma-separated, one per file)
                  </label>
                  <Input
                    placeholder="1,2,3"
                    value={reqIds.join(",")}
                    onChange={(e) =>
                      setReqIds(e.target.value.split(",").map((s) => s.trim()))
                    }
                  />
                </div>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Create Campaign
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
