import axios from 'axios';
import {
  createDemoApplication,
  filterDemoCampaigns,
  getDemoApplications,
  getDemoBusinessProfile,
  getDemoCampaign,
  getDemoSavedEntries,
  isDemoApplicationId,
  isDemoCampaignId,
  removeDemoApplication,
  saveDemoCampaign,
  unsaveDemoCampaign,
} from './demoCampaigns';

const API_BASE_URL = '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only treat a 401 as "your session is dead" when it comes from the
    // auth check itself (/auth/me). A 401 from some other, secondary
    // endpoint (e.g. the wishlist/saved-campaigns call on the public
    // navbar) should not blow away a perfectly valid login — the caller
    // that made that request already handles its own failure gracefully.
    // AuthContext's checkAuth() does the real session-validity check
    // against /auth/me and clears the session itself if that fails, so
    // we don't duplicate (and over-trigger) that logic here.
    const isAuthCheck = error?.config?.url?.includes('/auth/me');
    if (isAuthCheck && error?.response?.status === 401 && localStorage.getItem('access_token')) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') window.location.assign('/login');
    }
    return Promise.reject(error);
  },
);

export interface RegisterData {
  email: string;
  full_name: string;
  password: string;
  role: 'creator' | 'business';
  niche?: string;
  platform?: string;
  audience_size?: string;
  company_name?: string;
  industry?: string;
  team_size?: string;
  website?: string;
}

export interface LoginData {
  email: string;
  password: string;
  role?: 'creator' | 'business';
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
  last_login: string | null;
  profile?: Record<string, any>;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface CreatorSocialData {
  platform: string;
  username: string;
  profile_url: string;
  follower_count: number;
}

export interface CreatorPortfolioItemData {
  title: string;
  description?: string;
  media_url: string;
  platform?: string;
  type?: string;
}

export interface VideoSpec {
  platform: string;
  duration?: string;
  aspect_ratio?: string;
  resolution?: string;
  frame_rate?: string;
  file_type?: string;
  voiceover_required: boolean;
  subtitles_required: boolean;
}

export interface CreatorRequirements {
  categories?: string[];
  content_types?: string[];
  creator_sizes?: string[];
  locations?: string[];
  languages?: string[];
  follower_ranges?: string[];
  gender?: string;
  age_ranges?: string[];
}

export interface CreatorOnboardingData {
  display_name: string;
  username: string;
  bio: string;
  location: string;
  profile_image?: string | null;
  creator_type: string;
  niches: string[];
  content_languages: string[];
  content_types: string[];
  audience_age_range: string[];
  audience_location: string[];
  audience_interests: string[];
  socials: CreatorSocialData[];
  portfolio?: CreatorPortfolioItemData[];
  availability?: string;
  starting_price: number;
  payout_account_holder_name: string;
  payout_provider: string;
  payout_account_number: string;
  payout_branch?: string;
  payout_routing?: string;
  payout_method?: string;
}

export interface BusinessOnboardingData {
  company_name: string;
  business_type?: string;
  industry?: string;
  location?: string;
  website?: string;
  social_links?: Record<string, string | undefined>;
  description?: string;
  logo_url?: string | null;
  contact_person_name?: string;
  contact_phone?: string;
  interested_categories?: string[];
  preferred_content_types?: string[];
  typical_budget?: number;
  team_size?: string;
  year_established?: number;
  default_dos?: string[];
  default_donts?: string[];
  default_video_spec?: VideoSpec;
  default_creator_requirements?: CreatorRequirements;
  default_application_questions?: string[];
}

export type CampaignStatus =
  | 'draft'
  | 'published'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'closed';

export interface Campaign {
  id: number;
  business_id: number;
  title: string;
  category: string;
  description: string;
  responsibilities?: string | null;
  creator_types?: string[] | null;
  experience_level?: string | null;
  required_skills?: string[] | null;
  location?: string | null;
  work_arrangement?: string | null;
  requirements?: string | null;
  deliverables?: string[] | null;
  creators_needed: number;
  engagement_type?: string | null;
  duration?: string | null;
  pricing_model?: string | null;
  compensation_type?: string | null;
  price_type?: 'fixed' | 'negotiable' | null;
  /** Platform fee added on top of the creator payment (0.10 = 10%). */
  platform_fee_rate?: number | null;
  budget?: number | null;
  budget_min?: number | null;
  budget_max?: number | null;
  compensation_description?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  application_deadline?: string | null;
  application_questions?: string[] | null;
  status: CampaignStatus;
  is_active: boolean;
  created_at: string;
  updated_at?: string | null;
  application_count: number;
}

export interface CampaignCreateData {
  title: string;
  category: string;
  description: string;
  responsibilities?: string;
  creator_types?: string[];
  creators_needed?: number;
  deliverables?: string[];
  engagement_type?: string;
  duration?: string;
  work_arrangement?: string;
  pricing_model?: string;
  compensation_type?: string;
  price_type?: 'fixed' | 'negotiable';
  budget?: number;
  budget_min?: number;
  budget_max?: number;
  compensation_description?: string;
  experience_level?: string;
  required_skills?: string[];
  location?: string;
  requirements?: string;
  start_date?: string;
  end_date?: string;
  application_deadline?: string;
  application_questions?: string[];
}

export interface CampaignListResponse {
  campaigns: Campaign[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface CampaignListParams {
  status?: string;
  category?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PublicCampaign extends Campaign {
  brand_name?: string | null;
  brand_location?: string | null;
  brand_logo?: string | null;
  deadline?: string | null;
  creator_requirements?: CreatorRequirements | null;
  required_platform?: string | null;
  required_platforms?: string[] | null;
}

export interface PublicCampaignListResponse {
  campaigns: PublicCampaign[];
  total?: number;
  page?: number;
  limit?: number;
  pages?: number;
}

export interface PublicCampaignListParams {
  limit?: number;
  page?: number;
  category?: string;
  search?: string;
}

export interface PublicBusinessCampaign {
  id: number;
  title: string;
  category: string;
  status: string;
  hero_image?: string | null;
  budget?: number | null;
  campaign_type?: string | null;
}

export interface PublicBusinessProfile {
  id: number;
  company_name: string;
  business_type?: string | null;
  industry?: string | null;
  location?: string | null;
  website?: string | null;
  description?: string | null;
  logo_url?: string | null;
  cover_url?: string | null;
  social_links?: Record<string, string | undefined>;
  interested_categories: string[];
  preferred_content_types: string[];
  team_size?: string | null;
  year_established?: number | null;
  typical_budget?: number | null;
  is_onboarding_complete: boolean;
  is_published: boolean;
  campaigns: PublicBusinessCampaign[];
  completed_collaborations?: number;
  creators_worked_with?: number;
  work_history?: any[];
}

export type ApplicationStatus =
  | 'range_review'
  | 'range_declined'
  | 'pending'
  | 'selected'
  | 'accepted'
  | 'rejected'
  | 'withdrawn'
  | 'completed';

export interface ApplicationAnswer {
  question: string;
  answer: string;
}

export interface ApplicationNegotiation {
  conversation_id: number;
  price_type: 'fixed' | 'negotiable';
  negotiation_status: 'none' | 'open' | 'price_agreed';
  brand_decision: 'pending' | 'selected' | 'not_selected';
  agreed_amount: number | null;
  agreed_total: number | null;
  platform_fee: number | null;
  offers: { amount: number; status: string; by: 'brand' | 'creator'; created_at: string | null }[];
}

export interface Application {
  id: number;
  campaign_id: number;
  creator_id: number;
  creator_name?: string | null;
  creator_avatar?: string | null;
  campaign_title?: string | null;
  campaign_budget?: number | null;
  proposal: string;
  rate?: number | null;
  message?: string | null;
  application_answers?: ApplicationAnswer[] | null;
  selected_portfolio?: any[] | null;
  social_link?: string | null;
  creators_needed?: number | null;
  price_type?: 'fixed' | 'negotiable' | null;
  negotiation?: ApplicationNegotiation | null;
  status: ApplicationStatus;
  agreed_rate?: number | null;
  rate_locked?: boolean;
  created_at: string;
  updated_at?: string | null;
}

export interface ApplicationCreateData {
  campaign_id: number;
  proposal: string;
  rate?: number | null;
  message?: string | null;
  application_answers?: ApplicationAnswer[];
  selected_portfolio?: any[];
  social_link: string;
}

export interface SavedCampaignEntry {
  id: number;
  creator_id: number;
  campaign_id: number;
  created_at: string;
  campaign: Campaign;
  brand_name?: string | null;
  brand_logo?: string | null;
}

export interface PublicCreatorProfile {
  id: number;
  display_name?: string | null;
  username?: string | null;
  bio?: string | null;
  location?: string | null;
  profile_image?: string | null;
  creator_type?: string | null;
  categories: string[];
  content_types: string[];
  languages: string[];
  audience_age_range: string[];
  audience_location: string[];
  interests: string[];
  starting_price?: number | null;
  portfolio: any[];
  socials: any[];
  is_shortlisted?: boolean;
  avg_rating?: number | null;
  ratings_count?: number;
  completed_collaborations?: number;
  work_history?: any[];
}

export interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  reference_id?: number | null;
  is_read: boolean;
  created_at: string;
}

export interface Payment {
  id: number;
  application_id?: number | null;
  campaign_id?: number | null;
  payment_type: string;
  purchase_order_id: string;
  pidx?: string | null;
  transaction_id?: string | null;
  amount: number;
  platform_fee?: number | null;
  creator_payout?: number | null;
  currency: string;
  status: 'initiated' | 'funded' | 'released' | 'completed' | 'failed' | 'refunded';
  method: string;
  paid_at?: string | null;
  created_at: string;
  funding_account_name?: string | null;
  funding_account_masked?: string | null;
}

export interface PaymentSummary {
  role: string;
  this_month: number;
  lifetime: number;
  completed_payment_count: number;
}

export interface ContractEvidenceSnapshot {
  version?: number;
  historical?: boolean;
  captured_at?: string | null;
  campaign?: {
    id?: number;
    title?: string | null;
    category?: string | null;
    description?: string | null;
    responsibilities?: string | null;
    creator_types?: string[];
    experience_level?: string | null;
    required_skills?: string[];
    location?: string | null;
    work_arrangement?: string | null;
    requirements?: string | null;
    deliverables?: string[];
    creators_needed?: number | null;
    engagement_type?: string | null;
    duration?: string | null;
    pricing_model?: string | null;
    compensation_type?: string | null;
    price_type?: 'fixed' | 'negotiable' | null;
    budget?: number | null;
    budget_min?: number | null;
    budget_max?: number | null;
    compensation_description?: string | null;
    start_date?: string | null;
    end_date?: string | null;
    application_deadline?: string | null;
    application_questions?: string[];
    hero_image?: string | null;
  };
  application?: {
    id?: number;
    campaign_id?: number;
    creator_id?: number;
    creator_name?: string | null;
    proposal?: string | null;
    rate?: number | null;
    message?: string | null;
    application_answers?: { question: string; answer: string }[];
    selected_portfolio?: any[];
    status?: string | null;
    agreed_rate?: number | null;
    rate_locked?: boolean;
    deliverable_deadline?: string | null;
    creator_confirmed?: boolean;
    creator_verified?: boolean;
    created_at?: string | null;
    updated_at?: string | null;
  };
  final_terms?: {
    agreed_rate?: number | null;
    total_value?: number | null;
    platform_fee_rate?: number | null;
    platform_fee_amount?: number | null;
    terms_note?: string | null;
    start_date?: string | null;
    end_date?: string | null;
    finalized_at?: string | null;
  };
}

export interface Contract {
  id: number;
  campaign_id: number;
  application_id: number;
  business_id: number;
  creator_id: number;
  engagement_type?: string | null;
  duration?: string | null;
  pricing_model?: string | null;
  compensation_type?: string | null;
  price_type?: 'fixed' | 'negotiable' | null;
  compensation_description?: string | null;
  agreed_rate?: number | null;
  total_value?: number | null;
  platform_fee_rate: number;
  platform_fee_amount?: number | null;
  start_date?: string | null;
  end_date?: string | null;
  status: 'draft' | 'pending_payment' | 'active' | 'completed' | 'cancelled' | string;
  terms_note?: string | null;
  payment_method?: 'khalti' | 'wallet' | 'card' | 'demo' | null;
  payment_reference?: string | null;
  fee_paid: boolean;
  fee_paid_at?: string | null;
  created_at: string;
  updated_at?: string | null;
  campaign_title?: string | null;
  creator_name?: string | null;
  business_name?: string | null;
  evidence_snapshot?: ContractEvidenceSnapshot | null;
}

export interface ContractFinalizeData {
  agreed_rate: number;
  total_value?: number | null;
  terms_note?: string | null;
  start_date?: string | null;
  end_date?: string | null;
}


export interface ContractSummary {
  role: string;
  this_month: number;
  lifetime: number;
  active_contracts: number;
}

export interface CampaignDefaults {
  default_dos: string[];
  default_donts: string[];
  default_video_spec: VideoSpec | null;
  default_creator_requirements: CreatorRequirements | null;
  default_application_questions: string[];
}

const unwrap = <T>(request: Promise<{ data: T }>): Promise<T> =>
  request.then((response) => response.data);

export const register = (data: RegisterData) => unwrap(api.post<AuthResponse>('/auth/register', data));
export const login = (data: LoginData) => unwrap(api.post<AuthResponse>('/auth/login', data));
export const getCurrentUser = () => unwrap(api.get<User>('/auth/me'));
export const deleteAccount = async (password: string) => { await api.delete('/auth/account', { data: { password } }); };

export interface GoogleAuthResponse extends AuthResponse { is_new_user: boolean; }
export const googleAuth = (credential: string, role?: 'creator' | 'business') =>
  unwrap(api.post<GoogleAuthResponse>('/auth/google', { credential, role }));

export const forgotPassword = (email: string) =>
  unwrap(api.post<{ message: string }>('/auth/forgot-password', { email }));
export const resetPassword = (token: string, new_password: string) =>
  unwrap(api.post<{ message: string }>('/auth/reset-password', { token, new_password }));

export const completeCreatorOnboarding = (data: CreatorOnboardingData) => unwrap(api.post('/onboarding/creator/complete', data));
export const completeBusinessOnboarding = (data: BusinessOnboardingData) => unwrap(api.post('/onboarding/business/complete', data));
export type CreatorOnboardingProgressData = Partial<CreatorOnboardingData>;
export const saveCreatorProgress = (data: CreatorOnboardingProgressData) => unwrap(api.patch('/onboarding/creator/progress', data));
export const getCreatorProgress = async (): Promise<{ profile: any; socials: any[] } | null> => {
  try { return await unwrap(api.get('/onboarding/creator/profile')); }
  catch (error: any) { if (error?.response?.status === 404) return null; throw error; }
};
export type BusinessOnboardingProgressData = Partial<BusinessOnboardingData>;
export const saveBusinessProgress = (data: BusinessOnboardingProgressData) => unwrap(api.patch('/onboarding/business/progress', data));
export const getBusinessProgress = async (): Promise<{ profile: any } | null> => {
  try { return await unwrap(api.get('/onboarding/business/profile')); }
  catch (error: any) { if (error?.response?.status === 404) return null; throw error; }
};
export const getCampaignDefaults = async (): Promise<CampaignDefaults | null> => {
  try { return await unwrap(api.get<CampaignDefaults>('/onboarding/business/campaign-defaults')); }
  catch (error: any) { if (error?.response?.status === 404) return null; throw error; }
};
export const saveCampaignDefaults = (data: CampaignDefaults) => unwrap(api.patch<CampaignDefaults>('/onboarding/business/campaign-defaults', data));

export const getPublicBusinessProfile = async (businessId: number | string) => {
  if (isDemoCampaignId(businessId)) {
    const sample = getDemoBusinessProfile(businessId);
    if (sample) return sample;
  }
  return unwrap(api.get<PublicBusinessProfile>(`/businesses/${businessId}/public-profile`));
};
export const getCampaigns = (params?: CampaignListParams) => unwrap(api.get<CampaignListResponse>('/campaigns', { params }));
export const getPublicCampaigns = async (params?: PublicCampaignListParams): Promise<PublicCampaignListResponse> => {
  // Real campaigns always come first. Sample campaigns are appended after the
  // last real one (see api/demoCampaigns.ts).
  const samples = filterDemoCampaigns(params);
  const page = params?.page ?? 1;

  let real: PublicCampaignListResponse;
  try {
    real = await unwrap(api.get<PublicCampaignListResponse>('/campaigns/public', { params }));
  } catch (error) {
    // A page past the last real page may be rejected by the API; in that case
    // read page 1 only to learn how many real campaigns exist.
    if (page > 1 && samples.length) {
      const first = await unwrap(api.get<PublicCampaignListResponse>('/campaigns/public', { params: { ...params, page: 1 } }));
      real = { ...first, campaigns: [] };
    } else {
      throw error;
    }
  }

  if (!samples.length) return real;

  const limit = params?.limit ?? real.limit ?? (real.campaigns.length || samples.length);
  const realTotal = real.total ?? real.campaigns.length;
  const offset = (page - 1) * limit;

  let campaigns = real.campaigns;
  if (campaigns.length < limit && offset + campaigns.length >= realTotal) {
    const start = Math.max(0, offset + campaigns.length - realTotal);
    campaigns = [...campaigns, ...samples.slice(start, start + limit - campaigns.length)];
  }

  const total = realTotal + samples.length;
  return { ...real, campaigns, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) };
};
export const getPublicCampaign = async (id: number | string): Promise<PublicCampaign> => {
  const sample = isDemoCampaignId(id) ? getDemoCampaign(id) : null;
  if (sample) return sample;
  return unwrap(api.get<PublicCampaign>(`/campaigns/public/${id}`));
};
export const getCampaign = async (id: number | string): Promise<Campaign> => {
  const sample = isDemoCampaignId(id) ? getDemoCampaign(id) : null;
  if (sample) return sample;
  return unwrap(api.get<Campaign>(`/campaigns/${id}`));
};
export const createCampaign = (data: CampaignCreateData) => unwrap(api.post<Campaign>('/campaigns', data));
export const duplicateCampaign = (id: number | string) => unwrap(api.post<Campaign>(`/campaigns/${id}/duplicate`, {}));
export const updateCampaign = (id: number | string, data: Partial<CampaignCreateData>) => unwrap(api.put<Campaign>(`/campaigns/${id}`, data));
export const publishCampaign = (id: number | string) => unwrap(api.put<Campaign>(`/campaigns/${id}/publish`, {}));
export const deleteCampaign = async (id: number | string) => { await api.delete(`/campaigns/${id}`); };
export const closeCampaign = (id: number | string) => unwrap(api.put<Campaign>(`/campaigns/${id}/close`, {}));

export const createApplication = async (data: ApplicationCreateData): Promise<Application> => {
  // Sample campaigns: the application is kept in this browser only.
  if (isDemoCampaignId(data.campaign_id)) return createDemoApplication(data);
  return unwrap(api.post<Application>('/applications', data));
};
export const getApplications = async (params?: { campaign_id?: number; status?: string }): Promise<Application[]> => {
  if (params?.campaign_id != null && isDemoCampaignId(params.campaign_id)) {
    return getDemoApplications(params.campaign_id);
  }

  const real = await unwrap(api.get<Application[]>('/applications', { params }));
  if (params?.campaign_id != null) return real;

  const samples = getDemoApplications().filter((a) => !params?.status || a.status === params.status);
  return [...real, ...samples];
};
export type TrackerStatusGroup = 'under_review' | 'accepted' | 'rejected' | 'withdrawn';

export interface TrackerApplication {
  id: number;
  campaign_id: number;
  campaign_title?: string | null;
  campaign_category?: string | null;
  brand_name?: string | null;
  brand_logo?: string | null;
  platforms: string[];
  applied_platform?: string | null;
  compensation?: string | null;
  raw_status: string;
  status_group: TrackerStatusGroup;
  can_withdraw: boolean;
  contract_id?: number | null;
  created_at: string;
  updated_at?: string | null;
}

export interface ApplicationTracker {
  summary: {
    total: number;
    under_review: number;
    accepted: number;
    rejected: number;
    withdrawn: number;
  };
  applications: TrackerApplication[];
}

/** The signed-in creator's own applications (real records only, no sample data). */
export const getApplicationTracker = (sort: 'newest' | 'oldest' = 'newest') =>
  unwrap(api.get<ApplicationTracker>('/applications/tracker', { params: { sort } }));

export interface SelectionResult {
  application_id: number;
  contract_id: number;
  contract_status: string;
  agreed_rate?: number | null;
  total_value?: number | null;
  platform_fee?: number | null;
}

export const selectApplication = (id: number) =>
  unwrap(api.post<SelectionResult>(`/applications/${id}/select`));
export const updateApplicationStatus = (id: number, status: 'rejected') => unwrap(api.put<Application>(`/applications/${id}`, { status }));
export const withdrawApplication = async (id: number): Promise<{ message: string }> => {
  if (isDemoApplicationId(id)) {
    removeDemoApplication(id);
    return { message: 'Application withdrawn' };
  }
  return unwrap(api.delete<{ message: string }>(`/applications/${id}`));
};

export const getContracts = (status?: string) => unwrap(api.get<Contract[]>('/contracts', { params: status ? { status } : undefined }));
export const getContract = (id: number) => unwrap(api.get<Contract>(`/contracts/${id}`));
export const finalizeContract = (id: number, data: ContractFinalizeData) => unwrap(api.put<Contract>(`/contracts/${id}/finalize`, data));
export const completeContract = (id: number) => unwrap(api.put<Contract>(`/contracts/${id}/complete`));
// Hosted Khalti checkout for CreatorHub's contract service fee.
export const initiateContractFeeCheckout = (id: number) =>
  unwrap(api.post<{ payment_url: string | null; pidx: string | null; purchase_order_id: string; amount: number; transaction_id?: string; contract?: Contract }>(`/contracts/${id}/checkout`));
export const getContractSummary = () => unwrap(api.get<ContractSummary>('/contracts/summary/me'));

// ---------------------------------------------------------------------------
// Brand analytics (GET /api/analytics/business) - calculated by the backend
// from the brand's real campaigns, applications, contracts and payments.
// ---------------------------------------------------------------------------
export type AnalyticsRange = '7d' | '30d' | '90d' | 'all';

export interface BusinessAnalytics {
  range: AnalyticsRange;
  range_start: string | null;
  generated_at: string;
  has_campaigns: boolean;
  summary: {
    total_applications: number;
    creators_hired: number;
    total_spent: number;
    platform_fees: number;
    completion_rate: number;
  };
  funnel: {
    applications: number;
    selected: number;
    paid: number;
    completed: number;
    selected_pct: number | null;
    paid_pct: number | null;
    completed_pct: number | null;
  };
  campaign_statuses: { status: string; count: number }[];
  spend_over_time: {
    granularity: 'day' | 'month';
    points: { period: string; amount: number }[];
  };
  campaigns: {
    id: number;
    title: string;
    status: string;
    creators_needed: number;
    applications: number;
    hired: number;
  }[];
  attention: {
    count: number;
    pending_applications: {
      count: number;
      older_than_days: number;
      oldest_days: number | null;
      link: string;
    };
    unpaid_selected: {
      count: number;
      items: {
        contract_id: number;
        campaign_id: number;
        campaign_title: string | null;
        creator_name: string | null;
        status: string;
        fee_amount: number | null;
        link: string;
      }[];
    };
    closing_soon: {
      items: { campaign_id: number; title: string; deadline: string | null; link: string }[];
    };
  };
}

export const getBusinessAnalytics = (range: AnalyticsRange) =>
  unwrap(api.get<BusinessAnalytics>('/analytics/business', { params: { range } }));

function notifyWishlistChanged() {
  window.dispatchEvent(new Event('ch:wishlist-changed'));
}
export const saveCampaign = async (campaignId: number) => {
  if (isDemoCampaignId(campaignId)) {
    const sample = saveDemoCampaign(campaignId);
    notifyWishlistChanged();
    return sample;
  }
  const result = await unwrap(api.post<SavedCampaignEntry>('/saved-campaigns/', { campaign_id: campaignId }));
  notifyWishlistChanged();
  return result;
};
export const unsaveCampaign = async (campaignId: number) => {
  if (isDemoCampaignId(campaignId)) {
    unsaveDemoCampaign(campaignId);
    notifyWishlistChanged();
    return;
  }
  await api.delete(`/saved-campaigns/${campaignId}`);
  notifyWishlistChanged();
};
export const getSavedCampaigns = async (): Promise<SavedCampaignEntry[]> => {
  const real = await unwrap(api.get<SavedCampaignEntry[]>('/saved-campaigns/'));
  return [...real, ...getDemoSavedEntries()];
};

export const getCreatorProfile = (id: number | string) => unwrap(api.get<PublicCreatorProfile>(`/creators/${id}`));

export const getNotifications = (unreadOnly = false) => unwrap(api.get<Notification[]>('/notifications/', { params: { unread_only: unreadOnly } }));
export const getUnreadNotificationCount = async (): Promise<number> => {
  const response = await api.get<{ count: number }>('/notifications/unread-count');
  return Number(response.data.count) || 0;
};
export const markNotificationRead = (id: number) => unwrap(api.patch<Notification>(`/notifications/${id}/read`, { is_read: true }));
export const markAllNotificationsRead = async () => { await api.post('/notifications/read-all'); };

export const verifyPayment = (pidx: string) => unwrap(api.get<Payment>('/payments/verify', { params: { pidx } }));
export const getPaymentSummary = () => unwrap(api.get<PaymentSummary>('/payments/summary'));

export const uploadImage = async (file: File): Promise<{ url: string }> => {
  const formData = new FormData();
  formData.append('file', file);
  return unwrap(api.post<{ url: string }>('/uploads/image', formData, { headers: { 'Content-Type': 'multipart/form-data' } }));
};
export const uploadMedia = async (file: File): Promise<{ url: string; media_type: 'image' | 'video' }> => {
  const formData = new FormData();
  formData.append('file', file);
  return unwrap(api.post<{ url: string; media_type: 'image' | 'video' }>('/uploads/media', formData, { headers: { 'Content-Type': 'multipart/form-data' } }));
};

/* ============================================================
   ADMIN
   All endpoints are admin-only on the server (403 otherwise).
============================================================ */

export type AdminRange = '7d' | '30d' | '90d' | 'all';
export type AdminRevenueRange = '7d' | '30d' | '90d' | 'year' | 'all';
export type AdminUserStatus = 'active' | 'restricted';

export interface AdminPage {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

export interface AdminActivity {
  type: string;
  title: string;
  subject: string | null;
  at: string;
}

export interface AdminRevenuePoint {
  key: string;
  label: string;
  revenue: number;
}

export interface AdminRevenueChart {
  granularity: 'day' | 'month';
  points: AdminRevenuePoint[];
}

export interface AdminOverviewData {
  range: AdminRange;
  cards: {
    total_creators: number;
    total_businesses: number;
    new_creators: number;
    new_businesses: number;
    active_campaigns: number;
    platform_revenue: number;
    paid_contracts: number;
  };
  users: { creators: number; businesses: number };
  campaign_statuses: { status: string; count: number }[];
  revenue_trend: AdminRevenueChart;
  recent_activity: AdminActivity[];
}

export interface AdminListParams {
  search?: string;
  status?: string;
  sort?: 'newest' | 'oldest';
  range?: string;
  page?: number;
  page_size?: number;
}

export interface AdminCreatorRow {
  id: number;
  name: string;
  email: string;
  location: string | null;
  profile_image: string | null;
  status: AdminUserStatus;
  joined_at: string;
}

export interface AdminBusinessRow {
  id: number;
  name: string;
  email: string;
  logo_url: string | null;
  status: AdminUserStatus;
  campaigns: number;
  joined_at: string;
}

export interface AdminCampaignRow {
  id: number;
  title: string;
  business_id: number;
  business: string | null;
  is_platform_owned: boolean;
  status: string;
  is_restricted: boolean;
  applications: number;
  creators_needed: number;
  created_at: string;
}

export interface AdminUserList<T> extends AdminPage {
  items: T[];
  counts: { all: number; active: number; restricted: number };
}

export interface AdminCampaignList extends AdminPage {
  items: AdminCampaignRow[];
  counts: Record<string, number>;
}

export interface AdminCreatorDetail {
  id: number;
  name: string;
  email: string;
  username: string | null;
  profile_image: string | null;
  bio: string | null;
  location: string | null;
  creator_type: string | null;
  niches: string[];
  skills: string[];
  languages: string[];
  socials: { platform: string; username: string | null; profile_url: string | null; follower_count: number | null }[];
  status: AdminUserStatus;
  restricted_at: string | null;
  joined_at: string;
  stats: { applications: number; selected_campaigns: number; completed_contracts: number };
}

export interface AdminBusinessDetail {
  id: number;
  name: string;
  email: string;
  logo_url: string | null;
  location: string | null;
  description: string | null;
  industry: string | null;
  website: string | null;
  status: AdminUserStatus;
  restricted_at: string | null;
  joined_at: string;
  stats: {
    campaigns: number;
    completed_campaigns: number;
    contracts: number;
    platform_fees_paid: number;
    contract_value: number;
  };
}

export interface AdminCampaignApplication {
  id: number;
  creator_id: number;
  creator: string;
  status: string;
  rate: number | null;
  applied_at: string;
}

export interface AdminCampaignDetail {
  id: number;
  title: string;
  business_id: number;
  business: string | null;
  is_platform_owned: boolean;
  creators_selected: number;
  description: string;
  responsibilities: string | null;
  requirements: string | null;
  category: string;
  engagement_type: string | null;
  duration: string | null;
  creator_types: string[];
  required_skills: string[];
  deliverables: string[];
  location: string | null;
  work_arrangement: string | null;
  hero_image: string | null;
  compensation_type: string | null;
  budget: number | null;
  budget_min: number | null;
  budget_max: number | null;
  creators_needed: number;
  status: string;
  is_restricted: boolean;
  restricted_at: string | null;
  application_deadline: string | null;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
  total_applications: number;
  applications: AdminCampaignApplication[];
  selected_creators: AdminCampaignApplication[];
}

export interface AdminRevenueTransaction {
  id: number;
  date: string;
  campaign_id: number | null;
  campaign: string | null;
  business: string | null;
  contract_value: number | null;
  platform_fee: number;
  status: 'paid';
}

export interface AdminRevenueData extends AdminPage {
  range: AdminRevenueRange;
  summary: {
    total_revenue: number;
    revenue_this_month: number;
    revenue_this_year: number;
    paid_contracts: number;
    range_revenue: number;
    range_paid_contracts: number;
  };
  chart: AdminRevenueChart;
  breakdown: { type: string; label: string; count: number; amount: number }[];
  transactions: AdminRevenueTransaction[];
}

export const getAdminOverview = (range: AdminRange) =>
  api.get<AdminOverviewData>('/admin/overview', { params: { range } }).then((r) => r.data);

export const getAdminCreators = (params: AdminListParams) =>
  api.get<AdminUserList<AdminCreatorRow>>('/admin/creators', { params }).then((r) => r.data);
export const getAdminCreator = (id: number) =>
  api.get<AdminCreatorDetail>(`/admin/creators/${id}`).then((r) => r.data);
export const setAdminCreatorRestricted = (id: number, restricted: boolean, payload?: RestrictPayload) =>
  api.post(`/admin/creators/${id}/${restricted ? 'restrict' : 'reactivate'}`, restricted ? payload : undefined).then((r) => r.data);

export const getAdminBusinesses = (params: AdminListParams) =>
  api.get<AdminUserList<AdminBusinessRow>>('/admin/businesses', { params }).then((r) => r.data);
export const getAdminBusiness = (id: number) =>
  api.get<AdminBusinessDetail>(`/admin/businesses/${id}`).then((r) => r.data);
export const setAdminBusinessRestricted = (id: number, restricted: boolean, payload?: RestrictPayload) =>
  api.post(`/admin/businesses/${id}/${restricted ? 'restrict' : 'reactivate'}`, restricted ? payload : undefined).then((r) => r.data);

export const getAdminCampaigns = (params: AdminListParams) =>
  api.get<AdminCampaignList>('/admin/campaigns', { params }).then((r) => r.data);
export const getAdminCampaign = (id: number) =>
  api.get<AdminCampaignDetail>(`/admin/campaigns/${id}`).then((r) => r.data);
export const restrictAdminCampaign = (id: number, payload: RestrictPayload) =>
  api.post(`/admin/campaigns/${id}/restrict`, payload).then((r) => r.data);
export const selectAdminCampaignCreator = (campaignId: number, applicationId: number) =>
  api.post(`/admin/campaigns/${campaignId}/applications/${applicationId}/select`).then((r) => r.data);

export interface PlatformApplicationRow {
  id: number;
  campaign_id: number;
  campaign: string;
  creator_id: number;
  creator: string | null;
  status: string;
  rate: number | null;
  applied_at: string | null;
  can_select: boolean;
}
export interface PlatformApplicationList extends AdminPage {
  items: PlatformApplicationRow[];
  counts: Record<string, number>;
}
export interface PlatformPaymentRow {
  id: number;
  campaign_id: number;
  campaign: string;
  creator_id: number;
  creator: string | null;
  amount: number;
  status: string;
  start_date: string | null;
  end_date: string | null;
  created_at: string | null;
}
export interface PlatformPaymentList extends AdminPage {
  summary: { total_committed: number; active: number; completed: number; contracts: number };
  items: PlatformPaymentRow[];
  counts: Record<string, number>;
}

export const getPlatformApplications = (params: { search?: string; status?: string; page?: number; page_size?: number }) =>
  api.get<PlatformApplicationList>('/admin/platform/applications', { params }).then((r) => r.data);
export const getPlatformPayments = (params: { status?: string; page?: number; page_size?: number }) =>
  api.get<PlatformPaymentList>('/admin/platform/payments', { params }).then((r) => r.data);

export const getAdminRevenue = (params: { range: AdminRevenueRange; page?: number; page_size?: number }) =>
  api.get<AdminRevenueData>('/admin/revenue', { params }).then((r) => r.data);

/* ---------- complaints + restriction reasons ---------- */

export interface RestrictPayload {
  reason: string;
  note?: string;
  complaint_ids?: number[];
}

export interface RestrictionReason {
  value: string;
  label: string;
}

export interface ComplaintSummary {
  total: number;
  unique_reporters: number;
  open: number;
  top_category: string | null;
  top_category_label: string | null;
  top_category_reporters: number;
  flagged: boolean;
  open_complaints: { id: number; category_label: string; created_at: string }[];
}

export type ComplaintStatus = 'new' | 'under_review' | 'upheld' | 'dismissed';

export interface AdminComplaintRow {
  id: number;
  created_at: string;
  status: ComplaintStatus;
  category: string;
  category_label: string;
  target_type: 'user' | 'campaign' | 'platform';
  reporter: { id: number; name: string; role: string | null };
  target: {
    type: string;
    user_id: number | null;
    name: string;
    owner?: string | null;
    role: string | null;
    campaign_id: number | null;
    status: 'active' | 'restricted' | null;
  };
  repeat: { unique_reporters: number; top_category_reporters: number; flagged: boolean } | null;
}

export interface AdminComplaintDetail extends AdminComplaintRow {
  description: string;
  evidence_urls: string[];
  contract_id: number | null;
  admin_note: string | null;
  reviewed_at: string | null;
  related: { id: number; category_label: string; status: ComplaintStatus; created_at: string; reporter: string }[];
}

export interface AdminComplaintList extends AdminPage {
  items: AdminComplaintRow[];
  counts: Record<string, number>;
}

export interface MyComplaint {
  id: number;
  target_type: string;
  target_name: string | null;
  category: string;
  category_label: string;
  description: string;
  status: ComplaintStatus;
  created_at: string;
}

export interface ComplaintInput {
  target_type: 'user' | 'campaign' | 'platform';
  target_user_id?: number;
  target_campaign_id?: number;
  contract_id?: number;
  category: string;
  description: string;
  evidence_urls?: string[];
}

export const getRestrictionReasons = () =>
  api.get<RestrictionReason[]>('/admin/restriction-reasons').then((r) => r.data);

export const getAdminComplaints = (params: {
  status?: string;
  target_type?: string;
  flagged?: boolean;
  search?: string;
  page?: number;
  page_size?: number;
}) => api.get<AdminComplaintList>('/admin/complaints', { params }).then((r) => r.data);
export const getAdminComplaint = (id: number) =>
  api.get<AdminComplaintDetail>(`/admin/complaints/${id}`).then((r) => r.data);
export const updateAdminComplaint = (id: number, data: { status?: ComplaintStatus; admin_note?: string }) =>
  api.patch(`/admin/complaints/${id}`, data).then((r) => r.data);

export const fileComplaint = (data: ComplaintInput) =>
  api.post<MyComplaint>('/complaints', data).then((r) => r.data);
export interface ReceivedComplaint {
  id: number;
  category_label: string;
  about: string;
  status: string;
  created_at: string;
}
export const getReceivedComplaints = () =>
  api.get<ReceivedComplaint[]>('/complaints/received').then((r) => r.data);

export const getMyComplaints = () => api.get<MyComplaint[]>('/complaints/mine').then((r) => r.data);

// ============================================================
// MESSAGING / NEGOTIATION
// ============================================================
export interface ConversationOffer {
  id: number;
  proposer_id: number;
  amount: number;
  status: 'pending' | 'accepted' | 'declined' | 'superseded';
  created_at: string | null;
}

export interface Conversation {
  id: number;
  application_id: number;
  campaign_id: number;
  campaign_title: string;
  price_type: 'fixed' | 'negotiable';
  application_status: string;
  negotiation_status: 'none' | 'open' | 'price_agreed';
  brand_decision: 'pending' | 'selected' | 'not_selected';
  chat_permission_granted: boolean;
  is_closed: boolean;
  closed_reason: string | null;
  awaiting_selection: boolean;
  counterpart: { id: number | null; name: string; avatar: string | null };
  my_role: 'creator' | 'business';
  can_send: boolean;
  send_block_reason: string | null;
  creator_messages_used: number;
  creator_messages_limit: number | null;
  creator_messages_remaining: number | null;
  pending_offer: ConversationOffer | null;
  unread_count: number;
  last_message: { body: string; kind: string; created_at: string | null } | null;
  updated_at: string | null;
  agreed_amount: number | null;
  agreed_total: number | null;
  platform_fee: number | null;
  platform_fee_rate: number;
  listed_budget: number | null;
  listed_budget_min?: number | null;
  listed_budget_max?: number | null;
  // True while the assistant waits for the creator to answer the budget-range question.
  range_prompt_open?: boolean;
  // Guided chat: free typing opens only after the brand selects the creator.
  free_chat?: boolean;
  quick_replies?: { key: string; label: string }[];
  // True once price talk is open ("Negotiate price" / "Start negotiation"); the typed-price box needs it.
  negotiation_started?: boolean;
}

export interface ChatMessage {
  id: number;
  kind: 'user' | 'system' | 'offer' | 'assistant' | 'quick' | 'auto' | 'held';
  body: string;
  sender_id: number | null;
  mine: boolean;
  offer_id: number | null;
  created_at: string | null;
}

export const getConversations = () => unwrap(api.get<Conversation[]>('/conversations'));
export const getUnreadMessageCount = async (): Promise<number> => {
  const res = await api.get<{ count: number }>('/conversations/unread-count');
  return res.data.count ?? 0;
};
export const openConversationForApplication = (applicationId: number) =>
  unwrap(api.post<Conversation>(`/conversations/by-application/${applicationId}`));
export const getConversation = (id: number, afterId = 0) =>
  unwrap(api.get<{ conversation: Conversation; messages: ChatMessage[] }>(`/conversations/${id}`, { params: { after_id: afterId } }));
export const sendChatMessage = (id: number, body: string) =>
  unwrap(api.post<{ message: ChatMessage; conversation: Conversation }>(`/conversations/${id}/messages`, { body }));
export const makePriceOffer = (id: number, amount: number) =>
  unwrap(api.post<Conversation>(`/conversations/${id}/offers`, { amount }));
export const acceptPriceOffer = (id: number, offerId: number) =>
  unwrap(api.post<Conversation>(`/conversations/${id}/offers/${offerId}/accept`));
export const declinePriceOffer = (id: number, offerId: number) =>
  unwrap(api.post<Conversation>(`/conversations/${id}/offers/${offerId}/decline`));
export const selectNegotiatedCreator = (id: number) =>
  unwrap(api.post<{ conversation: Conversation; contract_id?: number }>(`/conversations/${id}/select`));
export const notSelectNegotiatedCreator = (id: number) =>
  unwrap(api.post<Conversation>(`/conversations/${id}/not-select`));
export const allowFurtherChat = (id: number) =>
  unwrap(api.post<Conversation>(`/conversations/${id}/allow-chat`));
export const sendQuickReply = (id: number, key: string) =>
  unwrap(api.post<{ message: ChatMessage; conversation: Conversation }>(`/conversations/${id}/quick-reply`, { key }));
export const respondToRange = (id: number, agree: boolean, amount?: number) =>
  unwrap(api.post<Conversation>(`/conversations/${id}/range-response`, { agree, amount }));
export const acceptListedPrice = (id: number) =>
  unwrap(api.post<Conversation>(`/conversations/${id}/accept-listed-price`));