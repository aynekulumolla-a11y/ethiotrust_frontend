import { Shield } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Shield className="h-6 w-6 text-emerald-600" />
              <span className="text-lg font-bold text-gray-900">
                Ethio<span className="text-emerald-600">Trust</span>
              </span>
            </div>
            <p className="text-sm text-gray-500">
              The Gold Standard for Transparent Giving & NGO Accountability in Ethiopia.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Platform</h3>
            <div className="space-y-2">
              <Link href="/campaigns" className="block text-sm text-gray-500 hover:text-emerald-600">Browse Campaigns</Link>
              <Link href="/auth/register" className="block text-sm text-gray-500 hover:text-emerald-600">Get Started</Link>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Trust</h3>
            <div className="space-y-2">
              <span className="block text-sm text-gray-500">Fayda ID Verified</span>
              <span className="block text-sm text-gray-500">95/5 Automated Split</span>
              <span className="block text-sm text-gray-500">Immutable Audit Logs</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">API</h3>
            <div className="space-y-2">
              <a
                href="https://ethiotrust-api.duckdns.org/docs/"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-gray-500 hover:text-emerald-600"
              >
                Swagger Docs
              </a>
              <a
                href="https://ethiotrust-api.duckdns.org/redoc/"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-gray-500 hover:text-emerald-600"
              >
                Redoc
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-200 text-center">
          <p className="text-sm text-gray-400">
            &copy; {new Date().getFullYear()} EthioTrust. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
