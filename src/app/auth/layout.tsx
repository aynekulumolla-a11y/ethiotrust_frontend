import { Shield } from "lucide-react";
import Link from "next/link";
import { FacebookSDK } from "@/components/auth/FacebookSDK";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50 flex flex-col">
      <FacebookSDK />
      <div className="p-6">
        <Link href="/" className="inline-flex items-center gap-2">
          <Shield className="h-7 w-7 text-emerald-600" />
          <span className="text-lg font-bold text-gray-900">
            Ethio<span className="text-emerald-600">Trust</span>
          </span>
        </Link>
      </div>
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
