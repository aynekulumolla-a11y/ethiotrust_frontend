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
  Heart,
  Globe,
  Zap,
  TrendingUp,
  Lock,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: Fingerprint,
    title: "Fayda ID Verification",
    description:
      "Every user is verified through Ethiopia's National Digital ID system, ensuring only legitimate individuals and organizations participate.",
    color: "from-emerald-500 to-teal-500",
  },
  {
    icon: FileSearch,
    title: "AI-Powered Document Vetting",
    description:
      "Automated OCR verification of NGO documents and campaign evidence, reducing fraud and speeding up approval processes.",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: Banknote,
    title: "95/5 Automated Split",
    description:
      "Every donation is automatically split — 95% goes directly to the NGO, 5% sustains the platform. Transparent and fair.",
    color: "from-amber-500 to-orange-500",
  },
  {
    icon: Eye,
    title: "Immutable Transparency Timeline",
    description:
      "Track every cent donated with a public, real-time log that cannot be tampered with. Full accountability guaranteed.",
    color: "from-purple-500 to-violet-500",
  },
  {
    icon: Shield,
    title: '"Midnight Policeman" Compliance',
    description:
      "Automated compliance enforcement monitors NGOs 24/7, locking non-compliant organizations until they meet requirements.",
    color: "from-red-500 to-rose-500",
  },
  {
    icon: Clock,
    title: "30-Day Proof of Delivery",
    description:
      "NGOs must submit proof of fund utilization within 30 days, ensuring accountability and donor confidence.",
    color: "from-indigo-500 to-blue-500",
  },
];

const stats = [
  { label: "Verified NGOs", value: "50+", icon: Globe },
  { label: "Campaigns Funded", value: "200+", icon: Heart },
  { label: "Active Donors", value: "10K+", icon: Users },
  { label: "ETB Tracked", value: "5M+", icon: TrendingUp },
];

const steps = [
  {
    step: "01",
    title: "Verify Your Identity",
    desc: "Register and verify through Fayda ID. Build trust with multi-factor authentication.",
    icon: Fingerprint,
    color: "bg-emerald-500",
  },
  {
    step: "02",
    title: "Donate or Create Campaigns",
    desc: "Browse verified campaigns or create your own. All documents are AI-verified for authenticity.",
    icon: Banknote,
    color: "bg-teal-500",
  },
  {
    step: "03",
    title: "Track Every Birr",
    desc: "Follow your donation in real-time through the transparency timeline. Full accountability.",
    icon: CheckCircle,
    color: "bg-cyan-500",
  },
];

const testimonials = [
  {
    name: "Abebe Tadesse",
    role: "Donor, Addis Ababa",
    quote:
      "For the first time, I can see exactly where my money goes. EthioTrust changed how I give.",
  },
  {
    name: "Selam Haile",
    role: "NGO Director",
    quote:
      "The compliance tools save us hours. Our donors trust us more because of the transparency timeline.",
  },
  {
    name: "Daniel Mekonnen",
    role: "Campaign Organizer",
    quote:
      "Creating a campaign was effortless. The Fayda ID verification builds instant credibility.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative animated-gradient overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-emerald-200/30 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-teal-200/30 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-cyan-100/20 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-28 lg:py-40">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/80 backdrop-blur-sm border border-emerald-200 text-emerald-700 text-sm font-medium mb-8 shadow-sm">
              <Sparkles className="h-4 w-4" />
              Ethiopia&apos;s Most Trusted Donation Platform
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]">
              <span className="text-gray-900">Transparent Giving.</span>
              <br />
              <span className="gradient-text">Verified Trust.</span>
            </h1>
            <p className="mt-8 text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              EthioTrust ensures every donation reaches its intended recipient
              through verified identities, automated oversight, and immutable
              transparency — revolutionizing Ethiopian philanthropy.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4 flex-wrap">
              <Link href="/campaigns">
                <Button
                  size="lg"
                  className="gap-2 text-base px-8 py-6 rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/30 transition-all"
                >
                  Browse Campaigns <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button
                  variant="outline"
                  size="lg"
                  className="text-base px-8 py-6 rounded-xl border-2 hover:bg-gray-50"
                >
                  Start a Campaign
                </Button>
              </Link>
            </div>

            <div className="mt-12 flex items-center justify-center gap-2 text-sm text-gray-500">
              <Lock className="h-4 w-4" />
              <span>Secured by Fayda National ID &amp; Chapa Payments</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative -mt-8 z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center group">
                <div className="mx-auto w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center mb-3 group-hover:bg-emerald-100 transition-colors">
                  <stat.icon className="h-6 w-6 text-emerald-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-gray-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 text-emerald-700 text-sm font-medium mb-4">
              <Zap className="h-4 w-4" />
              Simple Process
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
              How EthioTrust Works
            </h2>
            <p className="mt-4 text-gray-600 max-w-xl mx-auto text-lg">
              A simple, secure process from registration to impact tracking
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((item, idx) => (
              <div key={item.step} className="relative group">
                {idx < steps.length - 1 && (
                  <div className="hidden md:block absolute top-16 left-[calc(50%+60px)] w-[calc(100%-120px)] h-0.5 bg-gradient-to-r from-emerald-300 to-teal-300" />
                )}
                <div className="relative p-8 rounded-2xl border border-gray-100 hover:border-emerald-200 hover:shadow-xl transition-all duration-300 bg-white group-hover:-translate-y-1">
                  <div
                    className={`w-14 h-14 rounded-2xl ${item.color} flex items-center justify-center mb-6 shadow-lg`}
                  >
                    <item.icon className="h-7 w-7 text-white" />
                  </div>
                  <span className="text-6xl font-bold text-gray-100 absolute top-4 right-6">
                    {item.step}
                  </span>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    {item.title}
                  </h3>
                  <p className="text-gray-500 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 text-emerald-700 text-sm font-medium mb-4">
              <Shield className="h-4 w-4" />
              Built for Trust
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
              Built on Trust &amp; Transparency
            </h2>
            <p className="mt-4 text-gray-600 max-w-xl mx-auto text-lg">
              Every feature is designed to ensure accountability at every level
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="group p-8 bg-white rounded-2xl border border-gray-100 hover:shadow-xl hover:border-emerald-200 transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform`}
                >
                  <f.icon className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">
                  {f.title}
                </h3>
                <p className="text-gray-500 leading-relaxed text-sm">
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
              Trusted by Thousands
            </h2>
            <p className="mt-4 text-gray-600 max-w-xl mx-auto text-lg">
              Hear from donors, NGOs, and campaign organizers
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="p-8 rounded-2xl bg-gradient-to-br from-gray-50 to-white border border-gray-100 hover:shadow-lg transition-shadow"
              >
                <div className="flex gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Sparkles
                      key={s}
                      className="h-4 w-4 text-amber-400 fill-amber-400"
                    />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 leading-relaxed italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div>
                  <p className="font-semibold text-gray-900">{t.name}</p>
                  <p className="text-sm text-gray-500">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700" />
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Ready to Make a Difference?
          </h2>
          <p className="mt-6 text-emerald-100 max-w-xl mx-auto text-lg leading-relaxed">
            Join thousands of Ethiopians who trust EthioTrust for transparent,
            verified, and accountable giving.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4 flex-wrap">
            <Link href="/auth/register">
              <Button
                size="lg"
                className="bg-white text-emerald-700 hover:bg-emerald-50 px-8 py-6 text-base rounded-xl shadow-lg"
              >
                Create Account
              </Button>
            </Link>
            <Link href="/campaigns">
              <Button
                variant="outline"
                size="lg"
                className="border-2 border-white/60 text-white hover:bg-white/10 px-8 py-6 text-base rounded-xl"
              >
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
