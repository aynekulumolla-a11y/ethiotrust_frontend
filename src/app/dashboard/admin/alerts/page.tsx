"use client";

import { useEffect, useState } from "react";
import { auditAPI } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import type { RiskAlert } from "@/types";
import { AlertTriangle, Loader2, CheckCircle } from "lucide-react";

export default function RiskAlertsPage() {
  const [alerts, setAlerts] = useState<RiskAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    auditAPI
      .alerts()
      .then((res) => setAlerts(res.data.results || res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleResolve = async (id: number) => {
    try {
      await auditAPI.updateAlert(id, { resolution_status: "RESOLVED" });
      setAlerts((prev) =>
        prev.map((a) =>
          a.alert_id === id ? { ...a, resolution_status: "RESOLVED" } : a
        )
      );
    } catch {
      // handle error
    }
  };

  const riskColors: Record<string, string> = {
    LOW: "bg-yellow-100 text-yellow-700",
    MEDIUM: "bg-orange-100 text-orange-700",
    HIGH: "bg-red-100 text-red-700",
  };

  const statusColors: Record<string, string> = {
    OPEN: "bg-red-50 text-red-600",
    INVESTIGATING: "bg-yellow-50 text-yellow-600",
    DISMISSED: "bg-gray-100 text-gray-600",
    RESOLVED: "bg-green-50 text-green-600",
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-8">
        <AlertTriangle className="h-6 w-6 text-red-600" />
        Risk Alerts
      </h1>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      ) : alerts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <CheckCircle className="h-12 w-12 text-green-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No Active Alerts</h3>
            <p className="text-gray-500 mt-1">System is running smoothly.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => (
            <Card key={alert.alert_id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={riskColors[alert.risk_level]}>{alert.risk_level}</Badge>
                      <Badge variant={statusColors[alert.resolution_status]}>
                        {alert.resolution_status}
                      </Badge>
                    </div>
                    <h3 className="text-sm font-semibold text-gray-900">{alert.alert_type}</h3>
                    {alert.admin_notes && (
                      <p className="text-sm text-gray-500 mt-1">{alert.admin_notes}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-2">{formatDate(alert.created_at)}</p>
                  </div>
                  {alert.resolution_status !== "RESOLVED" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleResolve(alert.alert_id)}
                      className="gap-1"
                    >
                      <CheckCircle className="h-3 w-3" /> Resolve
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
