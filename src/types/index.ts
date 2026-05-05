export interface User {
  user_id: number;
  uuid: string;
  full_name: string;
  phone_number: string | null;
  email: string;
  auth_provider: string;
  social_id: string | null;
  trust_level: number;
  fayda_status: string;
  fayda_id: string | null;
  is_staff: boolean;
  ngo: number | null;
  mfa_enabled: boolean;
  mfa_type?: string;
  role?: string;
  is_banned?: boolean;
  is_active?: boolean;
  is_superuser?: boolean;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginResponse {
  user?: User;
  tokens?: AuthTokens;
  mfa_required?: boolean;
  mfa_type?: string;
  email?: string;
  message?: string;
}

export interface RegisterResponse {
  status: string;
  message: string;
  user: { user_id: number; email: string; phone_number: string };
  next_step: string;
}

export interface Campaign {
  id: number;
  title: string;
  description: string;
  goal_amount: string;
  current_balance: string;
  status: string;
  end_date: string;
  created_at: string;
  updated_at: string;
  user: number;
  ngo: number;
  ngo_name?: string;
  category: number;
  category_name?: string;
  pod_submitted: boolean;
  is_high_risk: boolean;
  reviewed_by: number | null;
  assigned_to?: number | null;
  approved_by: number | null;
  approved_at: string | null;
  rejection_reason: string | null;
  review_notes: string | null;
}

export interface CampaignCategory {
  id: number;
  name: string;
  description: string;
  is_active: boolean;
  ocr_template_id: string | null;
  requirements?: CategoryRequirement[];
}

export interface CategoryRequirement {
  id: number;
  category: number;
  document_name: string;
  is_mandatory: boolean;
  description: string;
}

export interface Donation {
  donation_id: number;
  user: number | null;
  campaign: number;
  amount: string;
  chapa_reference: string;
  payment_status: string;
  is_anonymous: boolean;
  created_at: string;
}

export interface NGO {
  ngo_id: number;
  uuid: string;
  ngo_name: string;
  license_number: string;
  acso_certificate: string;
  bank_account_chapa: string;
  supported_sectors: string[];
  is_locked: boolean;
  office_address: string;
  admin_user: string;
  onboarded_by: string | null;
  activated_at: string | null;
}

export interface AuditLog {
  audit_id: number;
  actor: number | null;
  action_type: string;
  affected_table: string;
  target_id: number | null;
  ip_address: string | null;
  old_value: Record<string, unknown> | null;
  new_value: Record<string, unknown> | null;
  created_at: string;
}

export interface RiskAlert {
  alert_id: number;
  campaign: number | null;
  alert_type: string;
  risk_level: string;
  resolution_status: string;
  admin_notes: string | null;
  created_at: string;
}

export interface TimelineEvent {
  timeline_id: number;
  campaign: number;
  event_type: string;
  description: string;
  visibility: string;
  created_at: string;
}

export interface CampaignEvidence {
  id: number;
  campaign: number;
  requirement: number;
  requirement_name?: string;
  file: string;
  ocr_status?: string;
  ocr_result?: Record<string, unknown>;
  uploaded_at: string;
}

export interface DashboardSummary {
  timestamp: number;
  user_role: string;
  data: Record<string, unknown>;
}

export interface NGOStaff {
  id: number;
  user: number;
  user_email?: string;
  user_name?: string;
  ngo: number;
  staff_role: string;
  is_active: boolean;
  can_approve: boolean;
  assigned_at?: string;
}

export interface UserPermission {
  id: number;
  user: number;
  permission_name: string;
  granted_by: number;
  created_at: string;
}

export interface ProofOfDelivery {
  id: number;
  campaign: number;
  campaign_title?: string;
  file: string;
  is_under_investigation: boolean;
  report_count: number;
  uploaded_at: string;
}

export interface PodReport {
  id: number;
  pod: number;
  reporter: number;
  reason: string;
  created_at: string;
}

export interface BlacklistEntry {
  user_name: string;
  phone: string;
  reason: string;
  reported_by: string;
  created_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
