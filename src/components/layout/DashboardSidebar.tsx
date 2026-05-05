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
  ChevronRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles?: string[];
  section?: string;
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, section: "General" },
  { label: "My Campaigns", href: "/dashboard/campaigns", icon: Megaphone, section: "Campaigns" },
  { label: "Create Campaign", href: "/dashboard/campaigns/new", icon: Plus, section: "Campaigns" },
  { label: "Review Queue", href: "/dashboard/review", icon: ClipboardCheck, roles: ["REVIEWER", "NGO_ADMIN"], section: "Review" },
  { label: "Staff", href: "/dashboard/staff", icon: Users, roles: ["NGO_ADMIN"], section: "Management" },
  { label: "Profile", href: "/dashboard/profile", icon: User, section: "Account" },
  { label: "Security", href: "/dashboard/security", icon: ShieldCheck, section: "Account" },
  { label: "NGO Management", href: "/dashboard/admin/ngos", icon: Building2, roles: ["SUPER_ADMIN"], section: "Admin" },
  { label: "Audit Logs", href: "/dashboard/admin/audit", icon: FileText, roles: ["SUPER_ADMIN"], section: "Admin" },
  { label: "Risk Alerts", href: "/dashboard/admin/alerts", icon: AlertTriangle, roles: ["SUPER_ADMIN"], section: "Admin" },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const userRole = user?.role || (user?.is_staff ? "SUPER_ADMIN" : "DONOR");

  const filteredItems = navItems.filter(
    (item) => !item.roles || item.roles.includes(userRole)
  );

  const sections = filteredItems.reduce(
    (acc, item) => {
      const section = item.section || "General";
      if (!acc[section]) acc[section] = [];
      acc[section].push(item);
      return acc;
    },
    {} as Record<string, NavItem[]>
  );

  return (
    <aside className="w-72 bg-white/80 backdrop-blur-xl border-r border-gray-100 min-h-[calc(100vh-4rem)] hidden lg:block">
      <div className="p-5">
        <div className="flex items-center gap-3 mb-8 px-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">Dashboard</p>
            <p className="text-xs text-gray-400 capitalize">{userRole.toLowerCase().replace("_", " ")}</p>
          </div>
        </div>
        <nav className="space-y-6">
          {Object.entries(sections).map(([section, items]) => (
            <div key={section}>
              <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                {section}
              </p>
              <div className="space-y-0.5">
                {items.map((item) => {
                  const isActive = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 text-sm rounded-xl transition-all group",
                        isActive
                          ? "bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 font-semibold shadow-sm border border-emerald-100"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      )}
                    >
                      <div
                        className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
                          isActive
                            ? "bg-emerald-100 text-emerald-600"
                            : "bg-gray-100 text-gray-500 group-hover:bg-gray-200"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="flex-1">{item.label}</span>
                      {isActive && (
                        <ChevronRight className="h-4 w-4 text-emerald-400" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
}
