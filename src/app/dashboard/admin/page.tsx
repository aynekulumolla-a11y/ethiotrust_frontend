"use client";

import { useEffect, useState } from "react";
import { coreAPI } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Shield, Loader2, Users, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    coreAPI
      .dashboardSummary()
      .then((res) => setSummary(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const adminLinks = [
    { href: "/dashboard/admin/ngos", label: "NGO Management", icon: <Users className="h-8 w-8 text-emerald-600" />, desc: "Onboard, manage, and monitor NGOs" },
    { href: "/dashboard/admin/audit", label: "Audit Logs", icon: <Shield className="h-8 w-8 text-blue-600" />, desc: "View system audit trails" },
    { href: "/dashboard/admin/alerts", label: "Risk Alerts", icon: <AlertTriangle className="h-8 w-8 text-red-600" />, desc: "Monitor fraud and compliance alerts" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-8">
        <Shield className="h-6 w-6 text-emerald-600" />
        Admin Dashboard
      </h1>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {adminLinks.map((link) => (
          <Link key={link.href} href={link.href}>
            <Card className="hover:shadow-md transition-shadow h-full">
              <CardContent className="p-6 text-center">
                <div className="mx-auto mb-3">{link.icon}</div>
                <h3 className="font-semibold text-gray-900">{link.label}</h3>
                <p className="text-xs text-gray-500 mt-1">{link.desc}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Summary */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      ) : summary ? (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">System Overview</h2>
          </CardHeader>
          <CardContent>
            <pre className="text-xs text-gray-600 bg-gray-50 p-4 rounded-lg overflow-auto max-h-96">
              {JSON.stringify(summary, null, 2)}
            </pre>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-8 text-center text-gray-500">
            Unable to load system summary.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
