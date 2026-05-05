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
import { formatCurrency, getProgressPercent, getStatusColor, formatDate } from "@/lib/utils";
import type { Campaign, TimelineEvent } from "@/types";
import {
  ArrowLeft,
  Loader2,
  Heart,
  Calendar,
  Target,
  Clock,
  CheckCircle,
} from "lucide-react";
import { Suspense } from "react";

function CampaignDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [donating, setDonating] = useState(false);
  const [amount, setAmount] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [donateError, setDonateError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      if (!id) {
        if (!cancelled) setLoading(false);
        return;
      }
      try {
        const [campRes, timelineRes] = await Promise.all([
          campaignAPI.get(Number(id)),
          auditAPI.timeline({ campaign_id: id }),
        ]);
        if (!cancelled) {
          setCampaign(campRes.data);
          setTimeline(timelineRes.data.results || timelineRes.data || []);
        }
      } catch {
        // handle error
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchData();
    return () => { cancelled = true; };
  }, [id]);

  const handleDonate = async () => {
    if (!id || !amount || Number(amount) <= 0) {
      setDonateError("Enter a valid amount.");
      return;
    }
    setDonateError("");
    setDonating(true);
    try {
      const { data } = await paymentAPI.donate({
        campaign: Number(id),
        amount: Number(amount),
        is_anonymous: isAnonymous,
      });
      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      }
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setDonateError(axiosErr.response?.data?.message || "Donation failed.");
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

  if (!campaign) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-bold text-gray-900">Campaign Not Found</h2>
            <Link href="/campaigns/">
              <Button className="mt-4">Back to Campaigns</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const progress = getProgressPercent(campaign.current_balance, campaign.goal_amount);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <div className="flex-1 bg-gray-50">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
          <Link
            href="/campaigns/"
            className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-emerald-600 mb-6"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Campaigns
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <Badge variant={getStatusColor(campaign.status)}>{campaign.status}</Badge>
                    {campaign.is_high_risk && (
                      <Badge variant="bg-red-100 text-red-800">High Risk</Badge>
                    )}
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900 mt-3">{campaign.title}</h1>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none text-gray-600">
                    <p className="whitespace-pre-wrap">{campaign.description}</p>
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
                  </div>
                </CardContent>
              </Card>

              {timeline.length > 0 && (
                <Card>
                  <CardHeader>
                    <h2 className="text-lg font-semibold text-gray-900">Transparency Timeline</h2>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {timeline.map((event) => (
                        <div key={event.timeline_id} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full mt-2" />
                            <div className="w-px h-full bg-gray-200" />
                          </div>
                          <div className="pb-4">
                            <div className="flex items-center gap-2">
                              <Badge variant="bg-emerald-50 text-emerald-700">
                                {event.event_type}
                              </Badge>
                              <span className="text-xs text-gray-400">
                                {formatDate(event.created_at)}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{event.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-emerald-600 font-semibold">
                        {formatCurrency(campaign.current_balance)}
                      </span>
                      <span className="text-gray-400">
                        of {formatCurrency(campaign.goal_amount)}
                      </span>
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{progress}% funded</p>
                  </div>

                  {campaign.status === "LIVE" && (
                    <div className="space-y-3">
                      <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                        <Heart className="h-4 w-4 text-red-500" /> Donate Now
                      </h3>

                      {donateError && (
                        <div className="p-2 bg-red-50 text-xs text-red-700 rounded">
                          {donateError}
                        </div>
                      )}

                      <div className="flex gap-2">
                        {[100, 500, 1000, 5000].map((preset) => (
                          <button
                            key={preset}
                            onClick={() => setAmount(String(preset))}
                            className={`flex-1 py-1.5 text-xs rounded-lg border transition-colors ${
                              amount === String(preset)
                                ? "bg-emerald-50 border-emerald-500 text-emerald-700"
                                : "border-gray-200 text-gray-600 hover:bg-gray-50"
                            }`}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>

                      <Input
                        placeholder="Custom amount (ETB)"
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                      />

                      <label className="flex items-center gap-2 text-sm text-gray-600">
                        <input
                          type="checkbox"
                          checked={isAnonymous}
                          onChange={(e) => setIsAnonymous(e.target.checked)}
                          className="rounded text-emerald-600"
                        />
                        Donate anonymously
                      </label>

                      <Button
                        className="w-full"
                        onClick={handleDonate}
                        disabled={donating}
                      >
                        {donating ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        ) : null}
                        Donate {amount ? formatCurrency(amount) : ""}
                      </Button>

                      <p className="text-xs text-gray-400 text-center">
                        Powered by <span className="font-medium">Chapa</span> — Secure payment
                      </p>
                    </div>
                  )}

                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Target className="h-4 w-4" />
                      Goal: {formatCurrency(campaign.goal_amount)}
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
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    }>
      <CampaignDetailContent />
    </Suspense>
  );
}
