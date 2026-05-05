"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { campaignAPI, paymentAPI, auditAPI } from "@/lib/api";
import {
  formatCurrency,
  getProgressPercent,
  getStatusColor,
  formatDate,
} from "@/lib/utils";
import type { Campaign, TimelineEvent, CampaignEvidence } from "@/types";
import {
  ArrowLeft,
  Loader2,
  Heart,
  Calendar,
  Target,
  Clock,
  CheckCircle,
  FileText,
  AlertTriangle,
  Eye,
  ShieldCheck,
  Users,
  Building2,
} from "lucide-react";
import { Suspense } from "react";

function CampaignDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [evidences, setEvidences] = useState<CampaignEvidence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [donating, setDonating] = useState(false);
  const [amount, setAmount] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [donateError, setDonateError] = useState("");
  const [donateSuccess, setDonateSuccess] = useState("");
  const [activeTab, setActiveTab] = useState<
    "details" | "evidences" | "timeline"
  >("details");

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      if (!id) {
        if (!cancelled) setLoading(false);
        return;
      }
      try {
        const [campRes, timelineRes, evidenceRes] = await Promise.all([
          campaignAPI.get(Number(id)),
          auditAPI
            .timeline({ campaign_id: id })
            .catch(() => ({ data: { results: [] } })),
          campaignAPI
            .evidences(Number(id))
            .catch(() => ({ data: { results: [] } })),
        ]);
        if (!cancelled) {
          setCampaign(campRes.data);
          setTimeline(timelineRes.data.results || timelineRes.data || []);
          setEvidences(evidenceRes.data.results || evidenceRes.data || []);
        }
      } catch {
        if (!cancelled) setError("Failed to load campaign details.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchData();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleDonate = async () => {
    if (!id || !amount || Number(amount) <= 0) {
      setDonateError("Enter a valid amount.");
      return;
    }
    setDonateError("");
    setDonateSuccess("");
    setDonating(true);
    try {
      const { data } = await paymentAPI.donate({
        campaign: Number(id),
        amount: Number(amount),
        is_anonymous: isAnonymous,
      });
      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      } else {
        setDonateSuccess("Donation initiated! Redirecting...");
      }
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { message?: string; error?: string } };
        code?: string;
      };
      if (
        axiosErr.code === "ECONNABORTED" ||
        axiosErr.code === "ERR_NETWORK"
      ) {
        setDonateError(
          "Cannot connect to payment server. Please try again later."
        );
      } else {
        setDonateError(
          axiosErr.response?.data?.message ||
            axiosErr.response?.data?.error ||
            "Donation failed."
        );
      }
    } finally {
      setDonating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <AlertTriangle className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-gray-900">
              {error || "Campaign Not Found"}
            </h2>
            <Link href="/campaigns/">
              <Button className="mt-4">Back to Campaigns</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const progress = getProgressPercent(
    campaign.current_balance,
    campaign.goal_amount
  );

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <div className="flex-1 bg-gray-50">
        {/* Hero Header */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
            <Link
              href="/campaigns/"
              className="inline-flex items-center gap-1 text-sm text-emerald-100 hover:text-white mb-4"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Campaigns
            </Link>
            <div className="flex flex-wrap items-start gap-3 mb-3">
              <Badge
                variant={getStatusColor(campaign.status)}
                className="text-xs"
              >
                {campaign.status}
              </Badge>
              {campaign.is_high_risk && (
                <Badge variant="bg-red-100 text-red-800" className="text-xs">
                  High Risk
                </Badge>
              )}
              {campaign.category_name && (
                <Badge
                  variant="bg-white/20 text-white"
                  className="text-xs backdrop-blur"
                >
                  {campaign.category_name}
                </Badge>
              )}
            </div>
            <h1 className="text-3xl font-bold">{campaign.title}</h1>
            <div className="flex flex-wrap gap-4 mt-3 text-sm text-emerald-100">
              {campaign.ngo_name && (
                <span className="flex items-center gap-1">
                  <Building2 className="h-4 w-4" /> {campaign.ngo_name}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />{" "}
                {formatDate(campaign.created_at)}
              </span>
              {campaign.end_date && (
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" /> Ends{" "}
                  {formatDate(campaign.end_date)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Tab Navigation */}
              <div className="flex gap-1 bg-white p-1 rounded-xl border border-gray-200">
                {[
                  {
                    id: "details" as const,
                    label: "Details",
                    icon: FileText,
                  },
                  {
                    id: "evidences" as const,
                    label: `Evidence (${evidences.length})`,
                    icon: Eye,
                  },
                  {
                    id: "timeline" as const,
                    label: `Timeline (${timeline.length})`,
                    icon: Clock,
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      activeTab === tab.id
                        ? "bg-emerald-50 text-emerald-700 shadow-sm"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    <tab.icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Details Tab */}
              {activeTab === "details" && (
                <Card>
                  <CardContent className="p-6">
                    <div className="prose prose-sm max-w-none text-gray-600">
                      <p className="whitespace-pre-wrap">
                        {campaign.description}
                      </p>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Calendar className="h-4 w-4" />
                        Created {formatDate(campaign.created_at)}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Clock className="h-4 w-4" />
                        Ends {formatDate(campaign.end_date)}
                      </div>
                      {campaign.approved_at && (
                        <div className="flex items-center gap-2 text-sm text-green-600">
                          <CheckCircle className="h-4 w-4" />
                          Approved {formatDate(campaign.approved_at)}
                        </div>
                      )}
                      {campaign.rejection_reason && (
                        <div className="col-span-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                          <p className="font-medium">Rejection Reason:</p>
                          <p>{campaign.rejection_reason}</p>
                        </div>
                      )}
                      {campaign.review_notes && (
                        <div className="col-span-2 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
                          <p className="font-medium">Review Notes:</p>
                          <p>{campaign.review_notes}</p>
                        </div>
                      )}
                    </div>

                    {/* Campaign metadata */}
                    <div className="mt-6 pt-4 border-t border-gray-100">
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-xs text-gray-400">Category</p>
                          <p className="font-medium text-gray-900">
                            {campaign.category_name || `#${campaign.category}`}
                          </p>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-xs text-gray-400">Organization</p>
                          <p className="font-medium text-gray-900">
                            {campaign.ngo_name || `NGO #${campaign.ngo}`}
                          </p>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-xs text-gray-400">
                            Proof of Delivery
                          </p>
                          <p className="font-medium text-gray-900">
                            {campaign.pod_submitted ? (
                              <span className="text-green-600 flex items-center gap-1">
                                <ShieldCheck className="h-4 w-4" /> Submitted
                              </span>
                            ) : (
                              <span className="text-amber-600">Pending</span>
                            )}
                          </p>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-xs text-gray-400">
                            Donation Split
                          </p>
                          <p className="font-medium text-gray-900">
                            95% NGO / 5% Platform
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Evidences Tab */}
              {activeTab === "evidences" && (
                <Card>
                  <CardContent className="p-6">
                    {evidences.length === 0 ? (
                      <div className="text-center py-8">
                        <FileText className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">
                          No evidence documents uploaded yet.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {evidences.map((ev) => (
                          <div
                            key={ev.id}
                            className="p-4 border border-gray-200 rounded-lg hover:border-emerald-200 transition-colors"
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium text-gray-900 flex items-center gap-2">
                                  <FileText className="h-4 w-4 text-emerald-600" />
                                  {ev.requirement_name ||
                                    `Requirement #${ev.requirement}`}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                  Uploaded {formatDate(ev.uploaded_at)}
                                </p>
                              </div>
                              {ev.ocr_status && (
                                <Badge
                                  variant={
                                    ev.ocr_status === "VERIFIED"
                                      ? "bg-green-100 text-green-700"
                                      : ev.ocr_status === "FAILED"
                                        ? "bg-red-100 text-red-700"
                                        : "bg-amber-100 text-amber-700"
                                  }
                                >
                                  OCR: {ev.ocr_status}
                                </Badge>
                              )}
                            </div>
                            {ev.ocr_result &&
                              Object.keys(ev.ocr_result).length > 0 && (
                                <div className="mt-3 p-3 bg-gray-50 rounded-lg text-xs">
                                  <p className="font-medium text-gray-700 mb-1">
                                    OCR Results:
                                  </p>
                                  <div className="space-y-1">
                                    {Object.entries(ev.ocr_result).map(
                                      ([key, val]) => (
                                        <div
                                          key={key}
                                          className="flex gap-2 text-gray-600"
                                        >
                                          <span className="font-medium capitalize">
                                            {key}:
                                          </span>
                                          <span>{String(val)}</span>
                                        </div>
                                      )
                                    )}
                                  </div>
                                </div>
                              )}
                            {ev.file && (
                              <a
                                href={ev.file}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 mt-2 text-sm text-emerald-600 hover:text-emerald-700"
                              >
                                <Eye className="h-3 w-3" /> View Document
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Timeline Tab */}
              {activeTab === "timeline" && (
                <Card>
                  <CardContent className="p-6">
                    {timeline.length === 0 ? (
                      <div className="text-center py-8">
                        <Clock className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">
                          No timeline events recorded yet.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-0">
                        {timeline.map((event, idx) => (
                          <div key={event.timeline_id} className="flex gap-4">
                            <div className="flex flex-col items-center">
                              <div
                                className={`w-3 h-3 rounded-full mt-1.5 ${
                                  idx === 0
                                    ? "bg-emerald-500 ring-4 ring-emerald-100"
                                    : "bg-gray-300"
                                }`}
                              />
                              {idx < timeline.length - 1 && (
                                <div className="w-px flex-1 bg-gray-200 my-1" />
                              )}
                            </div>
                            <div className="pb-6">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant="bg-emerald-50 text-emerald-700">
                                  {event.event_type.replace(/_/g, " ")}
                                </Badge>
                                <span className="text-xs text-gray-400">
                                  {formatDate(event.created_at)}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600">
                                {event.description}
                              </p>
                              {event.visibility !== "PUBLIC" && (
                                <Badge
                                  variant="bg-gray-100 text-gray-500"
                                  className="text-xs mt-1"
                                >
                                  {event.visibility}
                                </Badge>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Progress Card */}
              <Card className="sticky top-4">
                <CardContent className="p-6">
                  <div className="mb-5">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-emerald-600 font-bold text-lg">
                        {formatCurrency(campaign.current_balance)}
                      </span>
                      <span className="text-gray-400">
                        of {formatCurrency(campaign.goal_amount)}
                      </span>
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between mt-1.5">
                      <p className="text-xs text-gray-400">
                        {progress}% funded
                      </p>
                      <p className="text-xs text-gray-400 flex items-center gap-1">
                        <Users className="h-3 w-3" /> supporters
                      </p>
                    </div>
                  </div>

                  {campaign.status === "LIVE" && (
                    <div className="space-y-3">
                      <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                        <Heart className="h-4 w-4 text-red-500" /> Donate Now
                      </h3>

                      {donateError && (
                        <div className="p-2 bg-red-50 border border-red-200 text-xs text-red-700 rounded-lg">
                          {donateError}
                        </div>
                      )}
                      {donateSuccess && (
                        <div className="p-2 bg-green-50 border border-green-200 text-xs text-green-700 rounded-lg">
                          {donateSuccess}
                        </div>
                      )}

                      <div className="grid grid-cols-4 gap-2">
                        {[100, 500, 1000, 5000].map((preset) => (
                          <button
                            key={preset}
                            onClick={() => setAmount(String(preset))}
                            className={`py-2 text-xs rounded-lg border transition-all ${
                              amount === String(preset)
                                ? "bg-emerald-50 border-emerald-500 text-emerald-700 font-medium shadow-sm"
                                : "border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300"
                            }`}
                          >
                            {preset.toLocaleString()}
                          </button>
                        ))}
                      </div>

                      <Input
                        placeholder="Custom amount (ETB)"
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                      />

                      <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isAnonymous}
                          onChange={(e) => setIsAnonymous(e.target.checked)}
                          className="rounded text-emerald-600 focus:ring-emerald-500"
                        />
                        Donate anonymously
                      </label>

                      <Button
                        className="w-full gap-2"
                        onClick={handleDonate}
                        disabled={donating}
                      >
                        {donating ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Heart className="h-4 w-4" />
                        )}
                        Donate{" "}
                        {amount ? formatCurrency(amount) : ""}
                      </Button>

                      <p className="text-xs text-gray-400 text-center">
                        Powered by{" "}
                        <span className="font-medium">Chapa</span> — Secure
                        payment
                      </p>
                    </div>
                  )}

                  {campaign.status !== "LIVE" && (
                    <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-500 text-center">
                      {campaign.status === "COMPLETED"
                        ? "This campaign has been completed. Thank you!"
                        : campaign.status === "LOCKED"
                          ? "This campaign is currently locked."
                          : "Donations are not available for this campaign status."}
                    </div>
                  )}

                  <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Target className="h-4 w-4" />
                      Goal: {formatCurrency(campaign.goal_amount)}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <ShieldCheck className="h-4 w-4" />
                      95% goes directly to the NGO
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default function CampaignViewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      }
    >
      <CampaignDetailContent />
    </Suspense>
  );
}
