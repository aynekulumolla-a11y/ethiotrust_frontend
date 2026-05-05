interface Window {
  FB: {
    login: (
      callback: (response: {
        authResponse?: { accessToken: string };
      }) => void,
      options?: { scope: string }
    ) => void;
    init: (params: {
      appId: string;
      cookie?: boolean;
      xfbml?: boolean;
      version: string;
    }) => void;
  };
  fbAsyncInit: () => void;
}
