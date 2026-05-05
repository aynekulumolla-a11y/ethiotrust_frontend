"use client";

import Script from "next/script";

const FB_APP_ID = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID || "";

export function FacebookSDK() {
  if (!FB_APP_ID) return null;

  return (
    <Script
      id="facebook-sdk"
      strategy="lazyOnload"
      src="https://connect.facebook.net/en_US/sdk.js"
      onLoad={() => {
        window.FB.init({
          appId: FB_APP_ID,
          cookie: true,
          xfbml: true,
          version: "v19.0",
        });
      }}
    />
  );
}
