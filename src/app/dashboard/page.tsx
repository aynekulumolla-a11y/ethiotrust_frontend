"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { coreAPI, campaignAPI } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  formatCurrency,
  getStatusColor,
  formatDate,
  getProgressPercent,
} from "@/lib/utils";
import type { Campaign } from "@/types";
import {
  Megaphone,
  Users,
  Banknote,
  TrendingUp,
  Loader2,
  ArrowRight,
  Sparkles,
  Building2,
  ShieldCheck,
  AlertTriangle,
  ClipboardCheck,
  Lock,
  CheckCircle,
  Eye,
} from "lucide-react";
import Link from "next/link";

interface DashboardData {
  overview?: {
    platform_health?: {
      segmentation?: { total_users?: number; verified_users?: number; banned_users?: number };
      ngo_overview?: { total_ngos?: number; locked_ngos?: number; active_ngos?: number };
      growth_30d?: { new_users?: number; new_ngos?: number };
      security?: { mfa_adoption_rate?: number };
    };
    financials?: { total_donations_etb?: number; monthly_donations?: number };
  };
  identity_deep_dive?: Record<string, unknown>;
  campaign_deep_dive?: {
    status_overview?: { live?: number; pending_review?: number; completed?: number };
    compliance?: { pods_submitted?: number; missing_pods?: number };
  };
  staff_stats?: {
    staff_metrics?: { total_staff?: number; active_staff?: number };
    risk_management?: { my_blacklisted_users_count?: number; is_institutionally_locked?: boolean };
  };
  campaign_performance?: {
    active_campaigns?: number;
    high_risk_flags?: number;
    tasks_pending_action?: number;
  };
  ngo_name?: string;
  ngo_context?: { is_locked?: boolean; ngo_name?: string };
  action_items?: { pending_reviews?: number; active_campaigns?: number };
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<DashboardData | null>(null);
  const [userRole, setUserRole] = useState<string>("");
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
        if (summaryRes) {
          setSummary(summaryRes.data.data);
          setUserRole(summaryRes.data.user_role || "");
        }
        if (campRes)
          setCampaigns(
            (campRes.data.results || campRes.data || []).slice(0, 6)
          );
      } catch {
        /* handled */
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-600 mb-4" />
        <p className="text-gray-500 text-sm">Loading dashboard...</p>
      </div>
    );
  }

  const isSuperAdmin = userRole === "SUPER_ADMIN" || user?.is_superuser;
  const isNGOAdmin = userRole === "NGO_ADMIN" || (user?.is_staff && user?.ngo);
  const isStaff = !isSuperAdmin && !isNGOAdmin && user?.is_staff;

  return (
    <div>
      {/* Welcome */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="h-5 w-5 text-emerald-500" />
          <span className="text-sm text-emerald-600 font-medium">
            {isSuperAdmin
              ? "System Administrator"
              : isNGOAdmin
                ? "NGO Administrator"
                : isStaff
                  ? "Staff Member"
                  : "Welcome back"}
          </span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">
          {user?.full_name || "Dashboard"}
        </h1>
        <p className="text-gray-500 mt-1">
          {isSuperAdmin
            ? "Platform overview and system management"
            : isNGOAdmin
              ? `Managing ${summary?.ngo_name || "your NGO"}`
              : isStaff
                ? `${summary?.ngo_context?.ngo_name || "Your organization"} workspace`
                : "Here's an overview of your activity"}
        </p>
      </div>

      {/* Super Admin Dashboard */}
      {isSuperAdmin && summary?.overview && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <StatCard
              label="Total Users"
              value={summary.overview.platform_health?.segmentation?.total_users ?? 0}
              icon={Users}
              color="from-emerald-500 to-teal-500"
              sub={`${summary.overview.platform_health?.segmentation?.verified_users ?? 0} verified`}
            />
            <StatCard
              label="Active NGOs"
              value={summary.overview.platform_health?.ngo_overview?.active_ngos ?? 0}
              icon={Building2}
              color="from-blue-500 to-cyan-500"
              sub={`${summary.overview.platform_health?.ngo_overview?.locked_ngos ?? 0} locked`}
            />
            <StatCard
              label="Total Donations"
              value={formatCurrency(summary.overview.financials?.total_donations_etb ?? 0)}
              icon={Banknote}
              color="from-amber-500 to-orange-500"
            />
            <StatCard
              label="MFA Adoption"
              value={`${summary.overview.platform_health?.security?.mfa_adoption_rate ?? 0}%`}
              icon={ShieldCheck}
              color="from-purple-500 to-violet-500"
            />
          </div>

          {summary.campaign_deep_dive && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
              <Card className="border-l-4 border-l-green-500">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Live Campaigns</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {summary.campaign_deep_dive.status_overview?.live ?? 0}
                      </p>
                    </div>
                    <Megaphone className="h-8 w-8 text-green-500 opacity-60" />
                  </div>
                </CardContent>
              </Card>
              <Card className="border-l-4 border-l-orange-500">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Pending Review</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {summary.campaign_deep_dive.status_overview?.pending_review ?? 0}
                      </p>
                    </div>
                    <ClipboardCheck className="h-8 w-8 text-orange-500 opacity-60" />
                  </div>
                </CardContent>
              </Card>
              <Card className="border-l-4 border-l-red-500">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Missing PoDs</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {summary.campaign_deep_dive.compliance?.missing_pods ?? 0}
                      </p>
                    </div>
                    <AlertTriangle className="h-8 w-8 text-red-500 opacity-60" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
            <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200">
              <CardContent className="p-5">
                <h3 className="font-semibold text-gray-900 mb-3">Quick Actions</h3>
                <div className="space-y-2">
                  <Link href="/dashboard/admin/ngos/">
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Building2 className="h-4 w-4" /> Manage NGOs
                    </Button>
                  </Link>
                  <Link href="/dashboard/admin/audit/">
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Eye className="h-4 w-4" /> Audit Logs
                    </Button>
                  </Link>
                  <Link href="/dashboard/admin/alerts/">
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <AlertTriangle className="h-4 w-4" /> Risk Alerts
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold text-gray-900 mb-3">30-Day Growth</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">New Users</span>
                    <span className="font-semibold text-emerald-600">
                      +{summary.overview.platform_health?.growth_30d?.new_users ?? 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">New NGOs</span>
                    <span className="font-semibold text-blue-600">
                      +{summary.overview.platform_health?.growth_30d?.new_ngos ?? 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Banned Users</span>
                    <span className="font-semibold text-red-600">
                      {summary.overview.platform_health?.segmentation?.banned_users ?? 0}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* NGO Admin Dashboard */}
      {isNGOAdmin && summary && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <StatCard
              label="Active Campaigns"
              value={summary.campaign_performance?.active_campaigns ?? 0}
              icon={Megaphone}
              color="from-emerald-500 to-teal-500"
            />
            <StatCard
              label="Total Staff"
              value={summary.staff_stats?.staff_metrics?.total_staff ?? 0}
              icon={Users}
              color="from-blue-500 to-cyan-500"
              sub={`${summary.staff_stats?.staff_metrics?.active_staff ?? 0} active`}
            />
            <StatCard
              label="Pending Actions"
              value={summary.campaign_performance?.tasks_pending_action ?? 0}
              icon={ClipboardCheck}
              color="from-amber-500 to-orange-500"
            />
            <StatCard
              label="High Risk"
              value={summary.campaign_performance?.high_risk_flags ?? 0}
              icon={AlertTriangle}
              color="from-red-500 to-rose-500"
            />
          </div>

          {summary.staff_stats?.risk_management?.is_institutionally_locked && (
            <Card className="mb-8 border-red-300 bg-red-50">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <Lock className="h-6 w-6 text-red-600" />
                  <div>
                    <h3 className="font-semibold text-red-800">Organization Locked</h3>
                    <p className="text-sm text-red-600">
                      Your NGO has been locked due to compliance issues. Please submit outstanding Proof of Delivery documents.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
            <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
              <CardContent className="p-5">
                <h3 className="font-semibold text-gray-900 mb-3">NGO Management</h3>
                <div className="space-y-2">
                  <Link href="/dashboard/staff/">
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Users className="h-4 w-4" /> Manage Staff
                    </Button>
                  </Link>
                  <Link href="/dashboard/campaigns/">
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Megaphone className="h-4 w-4" /> Campaigns
                    </Button>
                  </Link>
                  <Link href="/dashboard/review/">
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <ClipboardCheck className="h-4 w-4" /> Review Queue
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold text-gray-900 mb-3">Blacklist Status</h3>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                    <ShieldCheck className="h-6 w-6 text-red-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {summary.staff_stats?.risk_management?.my_blacklisted_users_count ?? 0}
                    </p>
                    <p className="text-sm text-gray-500">Blacklisted users</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* Staff Dashboard */}
      {isStaff && summary?.action_items && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
          <StatCard
            label="Pending Reviews"
            value={summary.action_items.pending_reviews ?? 0}
            icon={ClipboardCheck}
            color="from-amber-500 to-orange-500"
          />
          <StatCard
            label="Active Campaigns"
            value={summary.action_items.active_campaigns ?? 0}
            icon={Megaphone}
            color="from-emerald-500 to-teal-500"
          />
          {summary.ngo_context?.is_locked && (
            <Card className="sm:col-span-2 border-red-300 bg-red-50">
              <CardContent className="p-5 flex items-center gap-3">
                <Lock className="h-5 w-5 text-red-600" />
                <p className="text-sm text-red-700">Your NGO is currently locked due to compliance issues.</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Individual / Generic Stats */}
      {!isSuperAdmin && !isNGOAdmin && !isStaff && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <StatCard
            label="My Campaigns"
            value={campaigns.filter((c) => c.user === user?.user_id).length}
            icon={Megaphone}
            color="from-emerald-500 to-teal-500"
          />
          <StatCard
            label="Active"
            value={campaigns.filter((c) => c.status === "LIVE").length}
            icon={TrendingUp}
            color="from-blue-500 to-cyan-500"
          />
          <StatCard
            label="Trust Level"
            value={
              user?.trust_level === 2
                ? "Verified"
                : user?.trust_level === 1
                  ? "Basic"
                  : "N/A"
            }
            icon={ShieldCheck}
            color="from-amber-500 to-orange-500"
            sub={user?.trust_level === 1 ? "Upgrade with Fayda ID" : undefined}
          />
          <StatCard
            label="Total Raised"
            value={formatCurrency(
              campaigns.reduce(
                (sum, c) => sum + parseFloat(c.current_balance || "0"),
                0
              )
            )}
            icon={Banknote}
            color="from-purple-500 to-violet-500"
          />
        </div>
      )}

      {/* Recent Campaigns */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">
              {isSuperAdmin ? "Platform Campaigns" : "Recent Campaigns"}
            </h2>
            <Link
              href="/dashboard/campaigns/"
              className="text-sm text-emerald-600 hover:text-emerald-700 font-medium inline-flex items-center gap-1"
            >
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {campaigns.length === 0 ? (
            <div className="text-center py-8">
              <Megaphone className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No campaigns yet</p>
              {!isSuperAdmin && (
                <Link href="/dashboard/campaigns/new/">
                  <Button variant="outline" className="mt-3 gap-1">
                    Create Campaign <ArrowRight className="h-3 w-3" />
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {campaigns.map((c) => (
                <Link
                  key={c.id}
                  href={`/campaigns/view/?id=${c.id}`}
                  className="flex items-center justify-between py-4 hover:bg-gray-50 -mx-4 px-4 rounded-lg transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={getStatusColor(c.status)} className="text-xs">
                        {c.status}
                      </Badge>
                      {c.is_high_risk && (
                        <Badge variant="bg-red-100 text-red-700" className="text-xs">
                          High Risk
                        </Badge>
                      )}
                    </div>
                    <p className="font-medium text-gray-900 truncate">{c.title}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                      <span>{formatCurrency(c.goal_amount)} goal</span>
                      <span>{formatDate(c.created_at)}</span>
                    </div>
                  </div>
                  <div className="ml-4 text-right">
                    <p className="text-sm font-semibold text-emerald-600">
                      {getProgressPercent(c.current_balance, c.goal_amount)}%
                    </p>
                    <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden mt-1">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{
                          width: `${getProgressPercent(c.current_balance, c.goal_amount)}%`,
                        }}
                      />
                    </div>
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

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  sub,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  sub?: string;
}) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">{label}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
          </div>
          <div
            className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg`}
          >
            <Icon className="h-5 w-5 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
