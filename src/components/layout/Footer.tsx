import { Shield, ExternalLink, Heart } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">
                Ethio<span className="text-emerald-400">Trust</span>
              </span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              The Gold Standard for Transparent Giving &amp; NGO Accountability
              in Ethiopia.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Platform
            </h3>
            <div className="space-y-3">
              <Link
                href="/campaigns"
                className="block text-sm text-gray-400 hover:text-emerald-400 transition-colors"
              >
                Browse Campaigns
              </Link>
              <Link
                href="/auth/register"
                className="block text-sm text-gray-400 hover:text-emerald-400 transition-colors"
              >
                Get Started
              </Link>
              <Link
                href="/auth/login"
                className="block text-sm text-gray-400 hover:text-emerald-400 transition-colors"
              >
                Login
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Trust &amp; Security
            </h3>
            <div className="space-y-3">
              <span className="block text-sm text-gray-400">
                Fayda ID Verified
              </span>
              <span className="block text-sm text-gray-400">
                95/5 Automated Split
              </span>
              <span className="block text-sm text-gray-400">
                Immutable Audit Logs
              </span>
              <span className="block text-sm text-gray-400">
                Chapa Payment Gateway
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Developer
            </h3>
            <div className="space-y-3">
              <a
                href="https://ethiotrust-api.duckdns.org/docs/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-emerald-400 transition-colors"
              >
                Swagger Docs <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="https://ethiotrust-api.duckdns.org/redoc/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-emerald-400 transition-colors"
              >
                Redoc <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} EthioTrust. All rights reserved.
          </p>
          <p className="text-sm text-gray-500 flex items-center gap-1">
            Made with <Heart className="h-3.5 w-3.5 text-red-400 fill-red-400" /> in Ethiopia
          </p>
        </div>
      </div>
    </footer>
  );
}
