export type UserRole = "visitor" | "manager" | "admin";
export type UserStatus = "active" | "suspended";

export type VerificationStatus = "unverified" | "verified" | "needs_review";
export type PublicationStatus =
  | "draft"
  | "pending"
  | "published"
  | "rejected"
  | "archived";

export type SubmissionStatus =
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "needs_clarification";

export interface User {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  updated_at: string;
}

export interface Region {
  id: string;
  name: string;
  region_type: string;
  province: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string;
  is_active: boolean;
}

export interface DestinationMedia {
  id: string;
  destination_id: string;
  media_url: string;
  media_type: string;
  caption: string | null;
  is_primary: boolean;
  uploaded_at: string;
}

export interface DestinationSource {
  id: string;
  destination_id: string;
  source_name: string;
  source_url: string | null;
  collected_at: string;
  verified_by: string | null;
  verified_at: string | null;
  notes: string | null;
}

export interface Destination {
  id: string;
  region_id: string;
  region_name?: string;
  category_id: string;
  category_name?: string;
  category_slug?: string;
  category_icon?: string;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  ticket_price_min: number | null;
  ticket_price_max: number | null;
  opening_hours: Record<string, string> | null;
  facilities: string[];
  contact_info: { phone?: string; email?: string; whatsapp?: string } | null;
  official_url: string | null;
  access_notes: string | null;
  verification_status: VerificationStatus;
  publication_status: PublicationStatus;
  last_verified_at: string | null;
  created_at: string;
  updated_at: string;
  primary_image?: string | null;
  media?: DestinationMedia[];
  sources?: DestinationSource[];
}

export interface SubmissionPayload {
  name: string;
  category_id: string;
  region_id: string;
  short_description: string;
  description: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  ticket_price_min: number | null;
  ticket_price_max: number | null;
  opening_hours: Record<string, string> | null;
  facilities: string[];
  contact_info: { phone?: string; email?: string; whatsapp?: string } | null;
  official_url: string | null;
  access_notes: string | null;
  primary_image?: string | null;
  gallery_images?: string[];
  source_name: string;
  source_url?: string | null;
  source_notes?: string | null;
}

export interface DestinationSubmission {
  id: string;
  destination_id: string | null;
  destination_name?: string | null;
  submitted_by: string;
  submitter_name?: string;
  title: string;
  payload: SubmissionPayload;
  status: SubmissionStatus;
  reviewed_by: string | null;
  reviewer_name?: string | null;
  review_note: string | null;
  submitted_at: string;
  reviewed_at: string | null;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  actor_name?: string | null;
  actor_role?: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  entity_label?: string | null;
  before_data: Record<string, unknown> | null;
  after_data: Record<string, unknown> | null;
  created_at: string;
}
