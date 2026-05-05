"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { authAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
const FB_APP_ID = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID || "";

function GoogleButton({
  onSuccess,
  loading,
  disabled,
}: {
  onSuccess: (token: string) => void;
  loading: boolean;
  disabled: boolean;
}) {
  // Dynamically import useGoogleLogin only when client ID exists
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { useGoogleLogin } = require("@react-oauth/google");

  const googleLogin = useGoogleLogin({
    onSuccess: (tokenResponse: { access_token: string }) => {
      onSuccess(tokenResponse.access_token);
    },
    onError: () => {
      // handled by parent
    },
    flow: "implicit" as const,
  });

  return (
    <button
      type="button"
      onClick={() => googleLogin()}
      disabled={disabled}
      className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white border-2 border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : (
        <svg className="h-5 w-5" viewBox="0 0 24 24">
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
          />
        </svg>
      )}
      Continue with Google
    </button>
  );
}

export function SocialAuthButtons() {
  const router = useRouter();
  const { setUser, setTokens } = useAuth();
  const [loading, setLoading] = useState<"google" | "facebook" | null>(null);
  const [error, setError] = useState("");

  const handleSocialSuccess = useCallback(
    async (provider: string, token: string) => {
      setLoading(provider as "google" | "facebook");
      setError("");
      try {
        const { data } = await authAPI.socialAuth({ provider, token });
        setTokens(data.tokens.access, data.tokens.refresh);
        setUser(data.user);
        router.push("/dashboard");
      } catch (err: unknown) {
        const axiosErr = err as {
          response?: { data?: { error?: string; detail?: string } };
          code?: string;
        };
        if (axiosErr.response?.data) {
          setError(
            axiosErr.response.data.error ||
              axiosErr.response.data.detail ||
              `${provider} authentication failed.`
          );
        } else if (
          axiosErr.code === "ECONNABORTED" ||
          axiosErr.code === "ERR_NETWORK"
        ) {
          setError("Cannot connect to the server. Please try again later.");
        } else {
          setError(`${provider} authentication failed.`);
        }
      } finally {
        setLoading(null);
      }
    },
    [router, setUser, setTokens]
  );

  const handleFacebookLogin = () => {
    setLoading("facebook");
    setError("");

    if (typeof window === "undefined" || !window.FB) {
      setError(
        "Facebook SDK not loaded. Please check your internet connection."
      );
      setLoading(null);
      return;
    }

    window.FB.login(
      (response: { authResponse?: { accessToken: string } }) => {
        if (response.authResponse) {
          handleSocialSuccess("facebook", response.authResponse.accessToken);
        } else {
          setError("Facebook login was cancelled.");
          setLoading(null);
        }
      },
      { scope: "email,public_profile" }
    );
  };

  const hasGoogle = !!GOOGLE_CLIENT_ID;
  const hasFacebook = !!FB_APP_ID;

  if (!hasGoogle && !hasFacebook) {
    return null;
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          {error}
        </div>
      )}

      {hasGoogle && (
        <GoogleButton
          onSuccess={(token) => handleSocialSuccess("google", token)}
          loading={loading === "google"}
          disabled={loading !== null}
        />
      )}

      {hasFacebook && (
        <button
          type="button"
          onClick={handleFacebookLogin}
          disabled={loading !== null}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-[#1877F2] border-2 border-[#1877F2] rounded-xl text-sm font-medium text-white hover:bg-[#166FE5] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading === "facebook" ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
          )}
          Continue with Facebook
        </button>
      )}
    </div>
  );
}
