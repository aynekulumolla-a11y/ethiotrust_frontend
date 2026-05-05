"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { campaignAPI } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, getStatusColor, formatDate, getProgressPercent } from "@/lib/utils";
import type { Campaign } from "@/types";
import { Plus, Loader2, Megaphone } from "lucide-react";

export default function MyCampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    campaignAPI
      .list()
      .then((res) => setCampaigns(res.data.results || res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Megaphone className="h-6 w-6 text-emerald-600" />
            My Campaigns
          </h1>
          <p className="text-gray-500 mt-1">Manage your campaigns</p>
        </div>
        <Link href="/dashboard/campaigns/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" /> New Campaign
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      ) : campaigns.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Megaphone className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No Campaigns Yet</h3>
            <p className="text-gray-500 mt-1 mb-4">Create your first campaign to get started</p>
            <Link href="/dashboard/campaigns/new">
              <Button>Create Campaign</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {campaigns.map((c) => {
            const progress = getProgressPercent(c.current_balance, c.goal_amount);
            return (
              <Card key={c.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant={getStatusColor(c.status)}>{c.status}</Badge>
                        {c.is_high_risk && <Badge variant="bg-red-100 text-red-800">High Risk</Badge>}
                      </div>
                      <Link href={`/campaigns/view/?id=${c.id}`}>
                        <h3 className="text-lg font-semibold text-gray-900 hover:text-emerald-600">
                          {c.title}
                        </h3>
                      </Link>
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">{c.description}</p>
                    </div>
                    <div className="text-right ml-6">
                      <p className="text-lg font-bold text-emerald-600">
                        {formatCurrency(c.current_balance)}
                      </p>
                      <p className="text-xs text-gray-400">
                        of {formatCurrency(c.goal_amount)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="flex justify-between mt-2 text-xs text-gray-400">
                      <span>{progress}% funded</span>
                      <span>Ends {formatDate(c.end_date)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
