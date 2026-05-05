"use client";

import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import {
  Shield,
  Eye,
  Users,
  Banknote,
  CheckCircle,
  ArrowRight,
  Fingerprint,
  FileSearch,
  Clock,
} from "lucide-react";

const features = [
  {
    icon: <Fingerprint className="h-8 w-8 text-emerald-600" />,
    title: "Fayda ID Verification",
    description:
      "Every user is verified through Ethiopia's National Digital ID system, ensuring only legitimate individuals and organizations participate.",
  },
  {
    icon: <FileSearch className="h-8 w-8 text-emerald-600" />,
    title: "AI-Powered Document Vetting",
    description:
      "Automated OCR verification of NGO documents and campaign evidence, reducing fraud and speeding up approval processes.",
  },
  {
    icon: <Banknote className="h-8 w-8 text-emerald-600" />,
    title: "95/5 Automated Split",
    description:
      "Every donation is automatically split — 95% goes directly to the NGO, 5% sustains the platform. Transparent and fair.",
  },
  {
    icon: <Eye className="h-8 w-8 text-emerald-600" />,
    title: "Immutable Transparency Timeline",
    description:
      "Track every cent donated with a public, real-time log that cannot be tampered with. Full accountability guaranteed.",
  },
  {
    icon: <Shield className="h-8 w-8 text-emerald-600" />,
    title: '"Midnight Policeman" Compliance',
    description:
      "Automated compliance enforcement monitors NGOs 24/7, locking non-compliant organizations until they meet requirements.",
  },
  {
    icon: <Clock className="h-8 w-8 text-emerald-600" />,
    title: "30-Day Proof of Delivery",
    description:
      "NGOs must submit proof of fund utilization within 30 days, ensuring accountability and donor confidence.",
  },
];

const stats = [
  { label: "Verified NGOs", value: "50+" },
  { label: "Campaigns Funded", value: "200+" },
  { label: "Donors Connected", value: "10K+" },
  { label: "ETB Transparently Tracked", value: "5M+" },
];

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-emerald-50 via-white to-amber-50 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 text-emerald-700 text-sm font-medium mb-6">
              <Shield className="h-4 w-4" />
              Trusted by Ethiopian NGOs & Donors
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 tracking-tight leading-tight">
              Transparent Giving.{" "}
              <span className="text-emerald-600">Verified Trust.</span>
            </h1>
            <p className="mt-6 text-lg text-gray-600 max-w-2xl mx-auto">
              EthioTrust ensures every donation reaches its intended recipient through
              verified identities, automated oversight, and immutable transparency
              — revolutionizing Ethiopian philanthropy.
            </p>
            <div className="mt-8 flex items-center justify-center gap-4 flex-wrap">
              <Link href="/campaigns">
                <Button size="lg" className="gap-2">
                  Browse Campaigns <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button variant="outline" size="lg">
                  Start a Campaign
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-emerald-600 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-bold text-white">{stat.value}</p>
                <p className="mt-1 text-emerald-100 text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">How EthioTrust Works</h2>
            <p className="mt-3 text-gray-600 max-w-xl mx-auto">
              A simple, secure process from registration to impact tracking
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Verify Your Identity",
                desc: "Register and verify through Fayda ID. Build trust with multi-factor authentication.",
                icon: <Users className="h-6 w-6" />,
              },
              {
                step: "02",
                title: "Donate or Create Campaigns",
                desc: "Browse verified campaigns or create your own. All documents are AI-verified for authenticity.",
                icon: <Banknote className="h-6 w-6" />,
              },
              {
                step: "03",
                title: "Track Every Birr",
                desc: "Follow your donation in real-time through the transparency timeline. Full accountability.",
                icon: <CheckCircle className="h-6 w-6" />,
              },
            ].map((item) => (
              <div key={item.step} className="relative p-6 rounded-xl border border-gray-200 hover:border-emerald-300 hover:shadow-md transition-all">
                <span className="text-5xl font-bold text-emerald-100">{item.step}</span>
                <div className="mt-4 flex items-center gap-2 text-emerald-600">
                  {item.icon}
                  <h3 className="text-lg font-semibold text-gray-900">{item.title}</h3>
                </div>
                <p className="mt-2 text-sm text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">Built on Trust & Transparency</h2>
            <p className="mt-3 text-gray-600 max-w-xl mx-auto">
              Every feature is designed to ensure accountability at every level
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f) => (
              <div key={f.title} className="p-6 bg-white rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
                <div className="mb-4">{f.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-emerald-600">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white">
            Ready to Make a Difference?
          </h2>
          <p className="mt-4 text-emerald-100 max-w-xl mx-auto">
            Join thousands of Ethiopians who trust EthioTrust for transparent,
            verified, and accountable giving.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4 flex-wrap">
            <Link href="/auth/register">
              <Button size="lg" className="bg-white text-emerald-700 hover:bg-emerald-50">
                Create Account
              </Button>
            </Link>
            <Link href="/campaigns">
              <Button variant="outline" size="lg" className="border-white text-white hover:bg-emerald-700">
                Explore Campaigns
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
