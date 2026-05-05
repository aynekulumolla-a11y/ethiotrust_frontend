import { Shield, Lock } from "lucide-react";
import Link from "next/link";
import { FacebookSDK } from "@/components/auth/FacebookSDK";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex">
      <FacebookSDK />

      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-emerald-400/10 blur-3xl" />
        </div>

        <div className="relative flex flex-col justify-between p-12 w-full">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">
              EthioTrust
            </span>
          </Link>

          <div className="max-w-md">
            <h2 className="text-4xl font-bold text-white leading-tight mb-6">
              Transparent Giving.
              <br />
              Verified Trust.
            </h2>
            <p className="text-emerald-100 text-lg leading-relaxed mb-8">
              Join thousands of Ethiopians who trust EthioTrust for
              transparent, verified, and accountable giving.
            </p>
            <div className="flex items-center gap-3 text-emerald-200 text-sm">
              <Lock className="h-4 w-4" />
              <span>Secured by Fayda National ID &amp; Chapa Payments</span>
            </div>
          </div>

          <div className="flex items-center gap-6 text-emerald-200 text-sm">
            <span>Fayda ID Verified</span>
            <span className="w-1 h-1 rounded-full bg-emerald-300" />
            <span>AI Document Vetting</span>
            <span className="w-1 h-1 rounded-full bg-emerald-300" />
            <span>95/5 Split</span>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="w-full lg:w-1/2 flex flex-col animated-gradient">
        <div className="p-6 lg:hidden">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">
              Ethio<span className="gradient-text">Trust</span>
            </span>
          </Link>
        </div>
        <div className="flex-1 flex items-center justify-center px-4 sm:px-8 py-12">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
