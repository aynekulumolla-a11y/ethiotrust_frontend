"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { coreAPI, campaignAPI } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, getStatusColor, formatDate } from "@/lib/utils";
import type { Campaign } from "@/types";
import {
  LayoutDashboard,
  Megaphone,
  Users,
  Banknote,
  TrendingUp,
  Loader2,
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<Record<string, unknown> | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, campRes] = await Promise.all([
          coreAPI.dashboardSummary().catch(() => null),
          campaignAPI.list().catch(() => null),
        ]);
        if (summaryRes) setSummary(summaryRes.data.data);
        if (campRes) setCampaigns((campRes.data.results || campRes.data || []).slice(0, 5));
      } catch {
        // handle silently
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Campaigns",
      value: campaigns.length,
      icon: <Megaphone className="h-5 w-5 text-emerald-600" />,
      color: "bg-emerald-50",
    },
    {
      label: "Active",
      value: campaigns.filter((c) => c.status === "LIVE").length,
      icon: <TrendingUp className="h-5 w-5 text-blue-600" />,
      color: "bg-blue-50",
    },
    {
      label: "Trust Level",
      value: user?.trust_level ?? "N/A",
      icon: <Users className="h-5 w-5 text-amber-600" />,
      color: "bg-amber-50",
    },
    {
      label: "Total Raised",
      value: formatCurrency(
        campaigns.reduce((sum, c) => sum + parseFloat(c.current_balance || "0"), 0)
      ),
      icon: <Banknote className="h-5 w-5 text-purple-600" />,
      color: "bg-purple-50",
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <LayoutDashboard className="h-6 w-6 text-emerald-600" />
          Dashboard
        </h1>
        <p className="text-gray-500 mt-1">
          Welcome back, <span className="font-medium">{user?.full_name}</span>
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${stat.color}`}>{stat.icon}</div>
                <div>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                  <p className="text-xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Summary Data */}
      {summary && (
        <Card className="mb-8">
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">Platform Summary</h2>
          </CardHeader>
          <CardContent>
            <pre className="text-xs text-gray-600 bg-gray-50 p-4 rounded-lg overflow-auto">
              {JSON.stringify(summary, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* Recent Campaigns */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Recent Campaigns</h2>
            <Link href="/dashboard/campaigns" className="text-sm text-emerald-600 hover:underline">
              View all
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {campaigns.length === 0 ? (
            <p className="text-sm text-gray-500 py-4 text-center">No campaigns yet.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {campaigns.map((c) => (
                <Link
                  key={c.id}
                  href={`/campaigns/view/?id=${c.id}`}
                  className="flex items-center justify-between py-3 hover:bg-gray-50 -mx-6 px-6 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">{c.title}</p>
                    <p className="text-xs text-gray-400">{formatDate(c.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-emerald-600">
                      {formatCurrency(c.current_balance)}
                    </span>
                    <Badge variant={getStatusColor(c.status)}>{c.status}</Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
