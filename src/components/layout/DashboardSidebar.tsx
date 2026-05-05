"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Megaphone,
  Plus,
  ClipboardCheck,
  User,
  ShieldCheck,
  Users,
  Building2,
  FileText,
  AlertTriangle,
  Shield,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles?: string[];
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: "My Campaigns", href: "/dashboard/campaigns", icon: <Megaphone className="h-4 w-4" /> },
  { label: "Create Campaign", href: "/dashboard/campaigns/new", icon: <Plus className="h-4 w-4" /> },
  { label: "Review Queue", href: "/dashboard/review", icon: <ClipboardCheck className="h-4 w-4" />, roles: ["REVIEWER", "NGO_ADMIN"] },
  { label: "Staff", href: "/dashboard/staff", icon: <Users className="h-4 w-4" />, roles: ["NGO_ADMIN"] },
  { label: "Profile", href: "/dashboard/profile", icon: <User className="h-4 w-4" /> },
  { label: "Security", href: "/dashboard/security", icon: <ShieldCheck className="h-4 w-4" /> },
  { label: "NGO Management", href: "/dashboard/admin/ngos", icon: <Building2 className="h-4 w-4" />, roles: ["SUPER_ADMIN"] },
  { label: "Audit Logs", href: "/dashboard/admin/audit", icon: <FileText className="h-4 w-4" />, roles: ["SUPER_ADMIN"] },
  { label: "Risk Alerts", href: "/dashboard/admin/alerts", icon: <AlertTriangle className="h-4 w-4" />, roles: ["SUPER_ADMIN"] },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const userRole = user?.role || (user?.is_staff ? "SUPER_ADMIN" : "DONOR");

  const filteredItems = navItems.filter(
    (item) => !item.roles || item.roles.includes(userRole)
  );

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-4rem)] hidden lg:block">
      <div className="p-4">
        <div className="flex items-center gap-2 mb-6 px-3">
          <Shield className="h-5 w-5 text-emerald-600" />
          <span className="text-sm font-semibold text-gray-900">Dashboard</span>
        </div>
        <nav className="space-y-1">
          {filteredItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors",
                  isActive
                    ? "bg-emerald-50 text-emerald-700 font-medium"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
