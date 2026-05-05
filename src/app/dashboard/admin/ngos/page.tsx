"use client";

import { useEffect, useState } from "react";
import { adminAPI } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Loader2 } from "lucide-react";

interface NGOItem {
  ngo_id: number;
  ngo_name: string;
  license_number: string;
  is_locked: boolean;
  office_address: string;
  admin_user: string;
  activated_at: string | null;
}

export default function NGOManagementPage() {
  const [ngos, setNgos] = useState<NGOItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI
      .listUsers()
      .then((res) => {
        const data = res.data.results || res.data || [];
        setNgos(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-8">
        <Building2 className="h-6 w-6 text-emerald-600" />
        NGO Management
      </h1>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      ) : ngos.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Building2 className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No NGOs Found</h3>
            <p className="text-gray-500 mt-1">NGOs will appear here once onboarded.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {ngos.map((ngo) => (
            <Card key={ngo.ngo_id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{ngo.ngo_name}</h3>
                    <p className="text-sm text-gray-500 mt-1">License: {ngo.license_number}</p>
                    <p className="text-sm text-gray-500">Address: {ngo.office_address}</p>
                    <p className="text-sm text-gray-500">Admin: {ngo.admin_user}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge
                      variant={ngo.is_locked ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}
                    >
                      {ngo.is_locked ? "Locked" : "Active"}
                    </Badge>
                    {ngo.activated_at && (
                      <span className="text-xs text-gray-400">
                        Activated: {new Date(ngo.activated_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
