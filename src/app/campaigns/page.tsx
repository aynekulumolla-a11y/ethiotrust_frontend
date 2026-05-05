"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { campaignAPI } from "@/lib/api";
import {
  formatCurrency,
  getProgressPercent,
  getStatusColor,
  formatDate,
} from "@/lib/utils";
import type { Campaign, CampaignCategory } from "@/types";
import {
  Search,
  Loader2,
  Target,
  TrendingUp,
  Calendar,
  ArrowRight,
  Filter,
} from "lucide-react";

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [categories, setCategories] = useState<CampaignCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        const [campRes, catRes] = await Promise.all([
          campaignAPI.list(),
          campaignAPI.categories().catch(() => ({ data: [] })),
        ]);
        if (!cancelled) {
          setCampaigns(campRes.data.results || campRes.data || []);
          setCategories(catRes.data.results || catRes.data || []);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const axiosErr = err as { code?: string };
          if (axiosErr.code === "ECONNABORTED" || axiosErr.code === "ERR_NETWORK") {
            setError("Cannot connect to the server. The backend may be offline.");
          } else {
            setError("Failed to load campaigns.");
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = campaigns.filter((c) => {
    const matchSearch =
      !search ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase());
    const matchCategory =
      !selectedCategory || String(c.category) === selectedCategory;
    return matchSearch && matchCategory;
  });

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <div className="flex-1 bg-gray-50">
        {/* Header */}
        <div className="bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-white">
              Browse Campaigns
            </h1>
            <p className="text-emerald-100 mt-2 text-lg">
              Discover verified campaigns and make a difference
            </p>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  placeholder="Search campaigns..."
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border-0 bg-white/95 backdrop-blur-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-300 shadow-lg text-sm"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                <select
                  className="pl-11 pr-8 py-3.5 rounded-xl border-0 bg-white/95 backdrop-blur-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-300 shadow-lg text-sm appearance-none min-w-[180px]"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={String(cat.id)}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24">
              <Loader2 className="h-10 w-10 animate-spin text-emerald-600 mb-4" />
              <p className="text-gray-500">Loading campaigns...</p>
            </div>
          ) : error ? (
            <div className="text-center py-24">
              <div className="w-20 h-20 mx-auto rounded-2xl bg-red-50 flex items-center justify-center mb-6">
                <svg className="h-10 w-10 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Server Unreachable
              </h3>
              <p className="text-gray-500 mt-2 max-w-sm mx-auto">
                {error}
              </p>
              <button
                onClick={() => window.location.reload()}
                className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-medium text-sm"
              >
                Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-24">
              <div className="w-20 h-20 mx-auto rounded-2xl bg-gray-100 flex items-center justify-center mb-6">
                <Target className="h-10 w-10 text-gray-300" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                No Campaigns Found
              </h3>
              <p className="text-gray-500 mt-2 max-w-sm mx-auto">
                Try adjusting your search or filters to find campaigns
              </p>
              <Link href="/auth/register" className="inline-block mt-6">
                <Button className="gap-2 rounded-xl">
                  Start a Campaign <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500 mb-6">
                {filtered.length} campaign{filtered.length !== 1 ? "s" : ""}{" "}
                found
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((campaign) => {
                  const progress = getProgressPercent(
                    campaign.current_balance,
                    campaign.goal_amount
                  );
                  return (
                    <Link
                      key={campaign.id}
                      href={`/campaigns/view/?id=${campaign.id}`}
                    >
                      <Card className="group hover:shadow-xl transition-all duration-300 h-full border-gray-100 hover:border-emerald-200 hover:-translate-y-1 rounded-2xl overflow-hidden">
                        {/* Color bar */}
                        <div className="h-1.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <Badge variant={getStatusColor(campaign.status)}>
                              {campaign.status}
                            </Badge>
                            {campaign.category_name && (
                              <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-md">
                                {campaign.category_name}
                              </span>
                            )}
                          </div>
                          <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-700 transition-colors">
                            {campaign.title}
                          </h3>
                          <p className="text-sm text-gray-500 line-clamp-2 mb-5">
                            {campaign.description}
                          </p>

                          {/* Progress */}
                          <div className="space-y-2 mb-4">
                            <div className="flex justify-between text-sm">
                              <span className="font-semibold text-gray-900">
                                {formatCurrency(campaign.current_balance)}
                              </span>
                              <span className="text-gray-400">
                                of {formatCurrency(campaign.goal_amount)}
                              </span>
                            </div>
                            <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full animate-progress"
                                style={{
                                  width: `${Math.min(progress, 100)}%`,
                                }}
                              />
                            </div>
                            <div className="flex justify-between text-xs text-gray-400">
                              <span className="flex items-center gap-1">
                                <TrendingUp className="h-3 w-3" />
                                {progress.toFixed(0)}% funded
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatDate(campaign.end_date)}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                            {campaign.ngo_name && (
                              <span className="text-xs text-gray-500">
                                by {campaign.ngo_name}
                              </span>
                            )}
                            <span className="text-xs text-emerald-600 font-medium flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              View Details{" "}
                              <ArrowRight className="h-3 w-3" />
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
