"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { coreAPI, campaignAPI } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, getStatusColor, formatDate, getProgressPercent } from "@/lib/utils";
import type { Campaign } from "@/types";
import {
  Megaphone,
  Users,
  Banknote,
  TrendingUp,
  Loader2,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<Record<string, unknown> | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        const [summaryRes, campRes] = await Promise.all([
          coreAPI.dashboardSummary().catch(() => null),
          campaignAPI.list().catch(() => null),
        ]);
        if (cancelled) return;
        if (summaryRes) setSummary(summaryRes.data.data);
        if (campRes)
          setCampaigns(
            (campRes.data.results || campRes.data || []).slice(0, 5)
          );
      } catch {
        // handle silently
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchData();
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-600 mb-4" />
        <p className="text-gray-500 text-sm">Loading dashboard...</p>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Campaigns",
      value: campaigns.length,
      icon: Megaphone,
      color: "from-emerald-500 to-teal-500",
      bg: "bg-emerald-50",
    },
    {
      label: "Active",
      value: campaigns.filter((c) => c.status === "LIVE").length,
      icon: TrendingUp,
      color: "from-blue-500 to-cyan-500",
      bg: "bg-blue-50",
    },
    {
      label: "Trust Level",
      value: user?.trust_level ?? "N/A",
      icon: Users,
      color: "from-amber-500 to-orange-500",
      bg: "bg-amber-50",
    },
    {
      label: "Total Raised",
      value: formatCurrency(
        campaigns.reduce(
          (sum, c) => sum + parseFloat(c.current_balance || "0"),
          0
        )
      ),
      icon: Banknote,
      color: "from-purple-500 to-violet-500",
      bg: "bg-purple-50",
    },
  ];

  return (
    <div>
      {/* Welcome */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="h-5 w-5 text-emerald-500" />
          <span className="text-sm text-emerald-600 font-medium">
            Welcome back
          </span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">
          {user?.full_name || "Dashboard"}
        </h1>
        <p className="text-gray-500 mt-1">
          Here&apos;s an overview of your activity
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stat.value}
                    </p>
                  </div>
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}
                  >
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Summary Data */}
      {summary && (
        <Card className="mb-8">
          <CardHeader>
            <h2 className="text-lg font-bold text-gray-900">
              Platform Summary
            </h2>
          </CardHeader>
          <CardContent>
            <pre className="text-xs text-gray-600 bg-gray-50 p-4 rounded-xl overflow-auto border border-gray-100">
              {JSON.stringify(summary, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* Recent Campaigns */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">
              Recent Campaigns
            </h2>
            <Link
              href="/dashboard/campaigns"
              className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {campaigns.length === 0 ? (
            <div className="text-center py-10">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
                <Megaphone className="h-8 w-8 text-gray-300" />
              </div>
              <p className="text-sm font-medium text-gray-900">
                No campaigns yet
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Create your first campaign to get started
              </p>
              <Link
                href="/dashboard/campaigns/new"
                className="inline-flex items-center gap-1 text-sm text-emerald-600 font-medium mt-3 hover:text-emerald-700"
              >
                Create Campaign <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {campaigns.map((c) => {
                const progress = getProgressPercent(
                  c.current_balance,
                  c.goal_amount
                );
                return (
                  <Link
                    key={c.id}
                    href={`/campaigns/view/?id=${c.id}`}
                    className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors group border border-transparent hover:border-gray-100"
                  >
                    <div className="flex-1 min-w-0 mr-4">
                      <p className="text-sm font-semibold text-gray-900 truncate group-hover:text-emerald-700 transition-colors">
                        {c.title}
                      </p>
                      <div className="flex items-center gap-3 mt-1.5">
                        <span className="text-xs text-gray-400">
                          {formatDate(c.created_at)}
                        </span>
                        <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
                            style={{
                              width: `${Math.min(progress, 100)}%`,
                            }}
                          />
                        </div>
                        <span className="text-xs text-gray-400">
                          {progress.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-emerald-600">
                        {formatCurrency(c.current_balance)}
                      </span>
                      <Badge variant={getStatusColor(c.status)}>
                        {c.status}
                      </Badge>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
