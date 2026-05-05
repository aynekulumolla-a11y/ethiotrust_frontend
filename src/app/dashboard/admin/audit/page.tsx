"use client";

import { useEffect, useState } from "react";
import { auditAPI } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { AuditLog } from "@/types";
import { FileText, Loader2 } from "lucide-react";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    auditAPI
      .logs()
      .then((res) => setLogs(res.data.results || res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-8">
        <FileText className="h-6 w-6 text-emerald-600" />
        Audit Logs
      </h1>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      ) : logs.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No Audit Logs</h3>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Action</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Table</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Target</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">IP</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {logs.map((log) => (
                    <tr key={log.audit_id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <Badge variant="bg-blue-50 text-blue-700">{log.action_type}</Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{log.affected_table}</td>
                      <td className="px-4 py-3 text-gray-600">{log.target_id || "—"}</td>
                      <td className="px-4 py-3 text-gray-400 text-xs">{log.ip_address || "—"}</td>
                      <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(log.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
