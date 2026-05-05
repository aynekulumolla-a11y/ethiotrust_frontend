import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://ethiotrust-api.duckdns.org/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refresh = localStorage.getItem("refresh_token");
        if (refresh) {
          const { data } = await axios.post(`${API_BASE_URL}/../token/refresh/`, {
            refresh,
          });
          localStorage.setItem("access_token", data.access);
          original.headers.Authorization = `Bearer ${data.access}`;
          return api(original);
        }
      } catch {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        if (typeof window !== "undefined") {
          window.location.href = "/auth/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ─── Auth ────────────────────────────────────────────────
export const authAPI = {
  register: (data: {
    full_name: string;
    email: string;
    phone_number?: string;
    password: string;
    password_confirm: string;
  }) => api.post("/identity/auth/register/", data),

  verifyEmail: (data: { email: string; otp: string }) =>
    api.post("/identity/auth/verify-email/", data),

  resendOTP: (email: string) =>
    api.post("/identity/auth/resend-otp/", { email }),

  login: (data: { email: string; password: string }) =>
    api.post("/identity/auth/login/", data),

  verifyMFA: (data: { email: string; code: string }) =>
    api.post("/identity/auth/verify-mfa/", data),

  socialAuth: (data: { provider: string; token: string }) =>
    api.post("/identity/auth/social-auth/", data),

  forgotPassword: (email: string) =>
    api.post("/identity/auth/forgot-password/", { email }),

  resetPassword: (data: { email: string; otp: string; new_password: string }) =>
    api.post("/identity/auth/reset-password/", data),

  changePassword: (data: { old_password: string; new_password: string }) =>
    api.post("/identity/auth/change-password/", data),

  getProfile: () => api.get("/identity/auth/manage-profile/"),

  updateProfile: (data: Partial<{ full_name: string; phone_number: string }>) =>
    api.patch("/identity/auth/manage-profile/", data),

  toggleMFA: (data: { enable: boolean; mfa_type: string; verification_code?: string }) =>
    api.post("/identity/auth/toggle-mfa/", data),

  confirmMFASetup: (data: { code: string }) =>
    api.post("/identity/auth/confirm-mfa-setup/", data),

  upgradeFayda: (data: { fayda_id: string }) =>
    api.post("/identity/auth/upgrade-to-fayda/", data),

  logout: (data: { refresh: string }) =>
    api.post("/identity/auth/logout/", data),
};

// ─── Campaigns ───────────────────────────────────────────
export const campaignAPI = {
  list: (params?: Record<string, string>) =>
    api.get("/campaigns/list/", { params }),

  get: (id: number) => api.get(`/campaigns/list/${id}/`),

  create: (formData: FormData) =>
    api.post("/campaigns/list/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  update: (id: number, data: Record<string, unknown>) =>
    api.patch(`/campaigns/list/${id}/`, data),

  delete: (id: number) => api.delete(`/campaigns/list/${id}/`),

  claim: (id: number) => api.post(`/campaigns/list/${id}/claim/`),

  approve: (id: number) => api.post(`/campaigns/list/${id}/approve/`),

  reject: (id: number, data: { reason: string }) =>
    api.post(`/campaigns/list/${id}/reject/`, data),

  uploadPoD: (id: number, formData: FormData) =>
    api.post(`/campaigns/list/${id}/upload-pod/`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  categories: () => api.get("/campaigns/categories/"),
};

// ─── Payments ────────────────────────────────────────────
export const paymentAPI = {
  donate: (data: { campaign: number; amount: number; is_anonymous?: boolean }) =>
    api.post("/payments/donate/", data),
};

// ─── Audit ───────────────────────────────────────────────
export const auditAPI = {
  logs: (params?: Record<string, string>) =>
    api.get("/audit/logs/", { params }),

  alerts: (params?: Record<string, string>) =>
    api.get("/audit/alerts/", { params }),

  updateAlert: (id: number, data: Record<string, unknown>) =>
    api.patch(`/audit/alerts/${id}/`, data),

  timeline: (params?: Record<string, string>) =>
    api.get("/audit/timeline/", { params }),
};

// ─── Core ────────────────────────────────────────────────
export const coreAPI = {
  dashboardSummary: () => api.get("/core/dashboard/summary/"),
};

// ─── Admin IAM ───────────────────────────────────────────
export const adminAPI = {
  listUsers: (params?: Record<string, string>) =>
    api.get("/identity/admin-iam/", { params }),

  getUser: (id: number) => api.get(`/identity/admin-iam/${id}/`),

  onboardNGO: (data: Record<string, unknown>) =>
    api.post("/identity/admin-iam/onboard-ngo/", data),

  blacklistUser: (data: { user_id: number; reason: string }) =>
    api.post("/identity/admin-iam/blacklist-user/", data),
};

// ─── Staff ───────────────────────────────────────────────
export const staffAPI = {
  list: () => api.get("/identity/staff/"),
  add: (data: { email: string; role: string }) =>
    api.post("/identity/staff/", data),
  remove: (id: number) => api.delete(`/identity/staff/${id}/`),
};
