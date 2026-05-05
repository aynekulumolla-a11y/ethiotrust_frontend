"use client";

import { useEffect, useState } from "react";
import { campaignAPI } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, getStatusColor, formatDate } from "@/lib/utils";
import type { Campaign } from "@/types";
import { ClipboardCheck, Loader2, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";

export default function ReviewQueuePage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    campaignAPI
      .list({ status: "OCR_VERIFIED" })
      .then((res) => setCampaigns(res.data.results || res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleClaim = async (id: number) => {
    setActionLoading(id);
    try {
      await campaignAPI.claim(id);
      setCampaigns((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: "PENDING_MANUAL" } : c))
      );
    } catch {
      // handle error
    } finally {
      setActionLoading(null);
    }
  };

  const handleApprove = async (id: number) => {
    setActionLoading(id);
    try {
      await campaignAPI.approve(id);
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
    } catch {
      // handle error
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: number) => {
    const reason = prompt("Rejection reason:");
    if (!reason) return;
    setActionLoading(id);
    try {
      await campaignAPI.reject(id, { reason });
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
    } catch {
      // handle error
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-8">
        <ClipboardCheck className="h-6 w-6 text-emerald-600" />
        Review Queue
      </h1>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      ) : campaigns.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ClipboardCheck className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No Campaigns to Review</h3>
            <p className="text-gray-500 mt-1">All caught up!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {campaigns.map((c) => (
            <Card key={c.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <Badge variant={getStatusColor(c.status)} className="mb-2">
                      {c.status}
                    </Badge>
                    <Link href={`/campaigns/view/?id=${c.id}`}>
                      <h3 className="text-lg font-semibold text-gray-900 hover:text-emerald-600">
                        {c.title}
                      </h3>
                    </Link>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{c.description}</p>
                    <div className="flex gap-4 mt-2 text-xs text-gray-400">
                      <span>Goal: {formatCurrency(c.goal_amount)}</span>
                      <span>Created: {formatDate(c.created_at)}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    {c.status === "OCR_VERIFIED" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleClaim(c.id)}
                        disabled={actionLoading === c.id}
                      >
                        {actionLoading === c.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          "Claim"
                        )}
                      </Button>
                    )}
                    {c.status === "PENDING_MANUAL" && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => handleApprove(c.id)}
                          disabled={actionLoading === c.id}
                          className="gap-1"
                        >
                          <CheckCircle className="h-3 w-3" /> Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => handleReject(c.id)}
                          disabled={actionLoading === c.id}
                          className="gap-1"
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
    </div>
  );
}
