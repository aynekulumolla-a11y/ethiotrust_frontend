"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons";
import { UserPlus, Loader2, User, Mail, Phone, Lock, Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    password: "",
    password_confirm: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (form.password !== form.password_confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const result = await register(form);
      router.push(
        `/auth/verify-email/?email=${encodeURIComponent(result.email)}`
      );
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: Record<string, unknown> };
        code?: string;
      };
      if (axiosErr.response?.data) {
        const msgs = Object.values(axiosErr.response.data).flat();
        setError(String(msgs.join(" ")));
      } else if (
        axiosErr.code === "ECONNABORTED" ||
        axiosErr.code === "ERR_NETWORK"
      ) {
        setError(
          "Cannot connect to the server. Please check your internet connection or try again later."
        );
      } else {
        setError("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-xl border-0">
      <CardHeader>
        <div className="text-center">
          <div className="mx-auto w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mb-5 shadow-lg shadow-emerald-500/25">
            <UserPlus className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Create Account</h1>
          <p className="text-sm text-gray-500 mt-1.5">
            Join EthioTrust and make a difference
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <SocialAuthButtons />

        <div className="relative my-7">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-white px-4 text-gray-400">
              or register with email
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700 flex items-start gap-2">
              <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-red-600 text-xs font-bold">!</span>
              </div>
              {error}
            </div>
          )}

          <div className="relative">
            <User className="absolute left-4 top-9 h-4 w-4 text-gray-400" />
            <Input
              id="full_name"
              label="Full Name *"
              placeholder="Abebe Kebede"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
              className="pl-11"
            />
          </div>

          <div className="relative">
            <Mail className="absolute left-4 top-9 h-4 w-4 text-gray-400" />
            <Input
              id="email"
              label="Email *"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              className="pl-11"
            />
          </div>

          <div className="relative">
            <Phone className="absolute left-4 top-9 h-4 w-4 text-gray-400" />
            <Input
              id="phone_number"
              label="Phone Number (Optional)"
              placeholder="+251912345678"
              value={form.phone_number}
              onChange={(e) =>
                setForm({ ...form, phone_number: e.target.value })
              }
              className="pl-11"
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-9 h-4 w-4 text-gray-400" />
            <Input
              id="password"
              label="Password *"
              type={showPassword ? "text" : "password"}
              placeholder="Min 8 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              className="pl-11 pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-9 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-9 h-4 w-4 text-gray-400" />
            <Input
              id="password_confirm"
              label="Confirm Password *"
              type="password"
              placeholder="Repeat password"
              value={form.password_confirm}
              onChange={(e) =>
                setForm({ ...form, password_confirm: e.target.value })
              }
              required
              className="pl-11"
            />
          </div>

          <div className="text-xs text-gray-400">
            By registering, you agree to our Terms of Service and Privacy
            Policy.
          </div>

          <Button type="submit" className="w-full py-3" disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            Create Account
          </Button>

          <p className="text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link
              href="/auth/login/"
              className="text-emerald-600 hover:text-emerald-700 font-semibold"
            >
              Login
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
