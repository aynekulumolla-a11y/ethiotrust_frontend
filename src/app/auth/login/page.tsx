"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons";
import { LogIn, Loader2, Mail, Lock, Ban } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isBanned, setIsBanned] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsBanned(false);
    setLoading(true);
    try {
      const result = await login(email, password);
      if (result.mfa_required) {
        router.push(
          `/auth/mfa/?email=${encodeURIComponent(result.email || email)}&mfa_type=${result.mfa_type || "EMAIL"}`
        );
      } else {
        router.push("/dashboard/");
      }
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: {
          data?: {
            error?: string;
            detail?: string;
            is_banned?: boolean;
            code?: string;
          };
        };
        code?: string;
      };
      if (axiosErr.response?.data?.is_banned || axiosErr.response?.data?.code === "banned") {
        setIsBanned(true);
        setError(
          axiosErr.response.data.error ||
            "Your account has been banned due to policy violations. Contact support for assistance."
        );
      } else if (axiosErr.response?.data) {
        setError(
          axiosErr.response.data.error ||
            axiosErr.response.data.detail ||
            "Invalid email or password."
        );
      } else if (
        axiosErr.code === "ECONNABORTED" ||
        axiosErr.code === "ERR_NETWORK"
      ) {
        setError(
          "Cannot connect to the server. Please check your internet connection or try again later."
        );
      } else {
        setError("Login failed. Please try again.");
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
            <LogIn className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome Back</h1>
          <p className="text-sm text-gray-500 mt-1.5">
            Login to your EthioTrust account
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
              or continue with email
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {isBanned && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              <div className="flex items-center gap-2 font-semibold mb-1">
                <Ban className="h-4 w-4" />
                Account Banned
              </div>
              <p>{error}</p>
              <p className="text-xs text-red-500 mt-2">
                If you believe this is an error, please contact{" "}
                <a
                  href="mailto:support@ethiotrust.org"
                  className="underline font-medium"
                >
                  support@ethiotrust.org
                </a>
              </p>
            </div>
          )}

          {error && !isBanned && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700 flex items-start gap-2">
              <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-red-600 text-xs font-bold">!</span>
              </div>
              {error}
            </div>
          )}

          <div className="relative">
            <Mail className="absolute left-4 top-9 h-4 w-4 text-gray-400" />
            <Input
              id="email"
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="pl-11"
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-9 h-4 w-4 text-gray-400" />
            <Input
              id="password"
              label="Password"
              type="password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="pl-11"
            />
          </div>

          <div className="text-right">
            <Link
              href="/auth/forgot-password/"
              className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
            >
              Forgot Password?
            </Link>
          </div>

          <Button
            type="submit"
            className="w-full py-3"
            disabled={loading || isBanned}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            Login
          </Button>

          <p className="text-center text-sm text-gray-500">
            Don&apos;t have an account?{" "}
            <Link
              href="/auth/register/"
              className="text-emerald-600 hover:text-emerald-700 font-semibold"
            >
              Register
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
