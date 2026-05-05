"use client";

import { useEffect, useState } from "react";
import { campaignAPI } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatCurrency, getStatusColor, formatDate } from "@/lib/utils";
import type { Campaign } from "@/types";
import {
  ClipboardCheck,
  Loader2,
  CheckCircle,
  XCircle,
  Eye,
  AlertTriangle,
  ArrowRight,
  X,
  FileText,
} from "lucide-react";
import Link from "next/link";

export default function ReviewQueuePage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [rejectModal, setRejectModal] = useState<{
    id: number;
    title: string;
  } | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "OCR_VERIFIED" | "PENDING_MANUAL">("all");

  const fetchCampaigns = async () => {
    try {
      const [ocrRes, manualRes] = await Promise.all([
        campaignAPI.list({ status: "OCR_VERIFIED" }).catch(() => ({ data: { results: [] } })),
        campaignAPI.list({ status: "PENDING_MANUAL" }).catch(() => ({ data: { results: [] } })),
      ]);
      const ocr = ocrRes.data.results || ocrRes.data || [];
      const manual = manualRes.data.results || manualRes.data || [];
      setCampaigns([...ocr, ...manual]);
    } catch {
      setError("Failed to load review queue.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleClaim = async (id: number) => {
    setActionLoading(id);
    setError("");
    try {
      await campaignAPI.claim(id);
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, status: "PENDING_MANUAL" } : c
        )
      );
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
      setError(axiosErr.response?.data?.error || "Failed to claim campaign.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleApprove = async (id: number) => {
    setActionLoading(id);
    setError("");
    try {
      await campaignAPI.approve(id);
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
      setError(axiosErr.response?.data?.error || "Failed to approve campaign.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async () => {
    if (!rejectModal || !rejectReason.trim()) return;
    setActionLoading(rejectModal.id);
    setError("");
    try {
      await campaignAPI.reject(rejectModal.id, { reason: rejectReason });
      setCampaigns((prev) => prev.filter((c) => c.id !== rejectModal.id));
      setRejectModal(null);
      setRejectReason("");
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
      setError(axiosErr.response?.data?.error || "Failed to reject campaign.");
    } finally {
      setActionLoading(null);
    }
  };

  const filteredCampaigns =
    activeFilter === "all"
      ? campaigns
      : campaigns.filter((c) => c.status === activeFilter);

  const ocrCount = campaigns.filter((c) => c.status === "OCR_VERIFIED").length;
  const manualCount = campaigns.filter(
    (c) => c.status === "PENDING_MANUAL"
  ).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <ClipboardCheck className="h-6 w-6 text-emerald-600" />
          Review Queue
        </h1>
        <div className="flex items-center gap-2 text-sm">
          <Badge variant="bg-amber-100 text-amber-700">{ocrCount} OCR Ready</Badge>
          <Badge variant="bg-blue-100 text-blue-700">{manualCount} Manual</Badge>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 mb-4 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" /> {error}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6">
        {[
          { id: "all" as const, label: `All (${campaigns.length})` },
          { id: "OCR_VERIFIED" as const, label: `OCR Verified (${ocrCount})` },
          { id: "PENDING_MANUAL" as const, label: `Manual Review (${manualCount})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id)}
            className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeFilter === tab.id
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600 mb-3" />
          <p className="text-sm text-gray-500">Loading review queue...</p>
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ClipboardCheck className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No Campaigns to Review</h3>
            <p className="text-gray-500 mt-1">All caught up! Check back later.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredCampaigns.map((c) => (
            <Card
              key={c.id}
              className={`hover:border-emerald-200 transition-colors ${
                c.is_high_risk ? "border-l-4 border-l-red-500" : ""
              }`}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={getStatusColor(c.status)} className="text-xs">
                        {c.status === "OCR_VERIFIED"
                          ? "OCR Verified"
                          : "Manual Review"}
                      </Badge>
                      {c.is_high_risk && (
                        <Badge variant="bg-red-100 text-red-700" className="text-xs">
                          High Risk
                        </Badge>
                      )}
                      {c.category_name && (
                        <Badge variant="bg-gray-100 text-gray-600" className="text-xs">
                          {c.category_name}
                        </Badge>
                      )}
                    </div>
                    <Link href={`/campaigns/view/?id=${c.id}`}>
                      <h3 className="text-lg font-semibold text-gray-900 hover:text-emerald-600 transition-colors">
                        {c.title}
                      </h3>
                    </Link>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                      {c.description}
                    </p>
                    <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-400">
                      <span>Goal: {formatCurrency(c.goal_amount)}</span>
                      <span>NGO: {c.ngo_name || `#${c.ngo}`}</span>
                      <span>Created: {formatDate(c.created_at)}</span>
                      {c.end_date && (
                        <span>Ends: {formatDate(c.end_date)}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 ml-4">
                    <Link href={`/campaigns/view/?id=${c.id}`}>
                      <Button variant="outline" size="sm" className="w-full gap-1">
                        <Eye className="h-3 w-3" /> View
                      </Button>
                    </Link>

                    {c.status === "OCR_VERIFIED" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleClaim(c.id)}
                        disabled={actionLoading === c.id}
                        className="w-full gap-1"
                      >
                        {actionLoading === c.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <FileText className="h-3 w-3" />
                        )}
                        Claim
                      </Button>
                    )}

                    {c.status === "PENDING_MANUAL" && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => handleApprove(c.id)}
                          disabled={actionLoading === c.id}
                          className="w-full gap-1"
                        >
                          {actionLoading === c.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <CheckCircle className="h-3 w-3" />
                          )}
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() =>
                            setRejectModal({ id: c.id, title: c.title })
                          }
                          disabled={actionLoading === c.id}
                          className="w-full gap-1"
                        >
                          <XCircle className="h-3 w-3" /> Reject
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Rejection Modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <Card className="w-full max-w-md mx-4 shadow-2xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <XCircle className="h-5 w-5 text-red-600" />
                  Reject Campaign
                </h2>
                <button
                  onClick={() => {
                    setRejectModal(null);
                    setRejectReason("");
                  }}
                  className="p-1 rounded-lg hover:bg-gray-100"
                >
                  <X className="h-4 w-4 text-gray-400" />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-500 mb-4">
                Rejecting: <strong>{rejectModal.title}</strong>
              </p>
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="reject-reason"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Rejection Reason *
                  </label>
                  <textarea
                    id="reject-reason"
                    rows={4}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none resize-none"
                    placeholder="Explain why this campaign is being rejected..."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="danger"
                    onClick={handleReject}
                    disabled={!rejectReason.trim() || actionLoading === rejectModal.id}
                    className="gap-1"
                  >
                    {actionLoading === rejectModal.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    Confirm Rejection
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setRejectModal(null);
                      setRejectReason("");
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
