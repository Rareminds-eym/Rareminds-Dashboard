export type GalleryMediaType = 'photo' | 'video';

export type GalleryVideoProvider = 'youtube' | 'vimeo' | 'hosted';

export type GalleryInstitutionType =
  | 'College'
  | 'Government Body'
  | 'Organization'
  | 'School'
  | 'University';

export type GalleryItemStatus =
  | 'draft'
  | 'pending_review'
  | 'approved'
  | 'published'
  | 'unpublished'
  | 'revoked';

export type GalleryClearanceStatus = 'pending' | 'approved' | 'revoked';

export type GallerySectorSlug = string;

export type GalleryGroupName = string;

export type GalleryAuditAction = 'publish' | 'tag_change' | 'revoke' | 'remove';

export interface GallerySector {
  id: string;
  slug: GallerySectorSlug;
  title: string;
  group_name: GalleryGroupName;
  description: string | null;
  card_image_url: string | null;
  parent_path: string;
  gallery_path: string;
  topic_options: string[];
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface GalleryItemSectorPlacement {
  item_id: string;
  sector_id: string;
  topics: string[];
  sort_order: number;
  is_featured: boolean;
  clearance_status: GalleryClearanceStatus;
  clearance_scope: string | null;
  clearance_expires_at: string | null;
  clearance_reviewer: string | null;
  clearance_evidence_ref: string | null;
  revoked_at: string | null;
  assigned_at: string;
  updated_at: string;
}

export interface GalleryItem {
  id: string;
  media_type: GalleryMediaType;
  title: string;
  caption: string | null;
  alt_text: string | null;
  image_url: string | null;
  video_url: string | null;
  thumbnail_url: string | null;
  video_provider: GalleryVideoProvider | null;
  subtitles_url: string | null;
  event_name: string | null;
  event_date: string | null;
  event_year: number | null;
  program: string | null;
  institution_type: GalleryInstitutionType | null;
  organization_name: string | null;
  location: string | null;
  status: GalleryItemStatus;
  show_in_central_gallery: boolean;
  central_clearance_status: GalleryClearanceStatus | null;
  central_clearance_expires_at: string | null;
  published_at: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
  placements?: GalleryItemSectorPlacement[];
}

export interface GalleryAuditLog {
  id: string;
  item_id: string;
  actor_id: string | null;
  action: GalleryAuditAction;
  change_details: Record<string, unknown>;
  created_at: string;
  gallery_items?: { title: string } | null;
}

export interface GallerySectorPlacementInput {
  sector_id: string;
  topics: string[];
  sort_order: number;
  is_featured: boolean;
  clearance_status: GalleryClearanceStatus;
  clearance_scope?: string | null;
  clearance_expires_at?: string | null;
  clearance_reviewer?: string | null;
  clearance_evidence_ref?: string | null;
}

export interface GalleryItemFormInput {
  media_type: GalleryMediaType;
  title: string;
  caption: string | null;
  alt_text: string | null;
  image_url: string | null;
  video_url: string | null;
  thumbnail_url: string | null;
  video_provider: GalleryVideoProvider | null;
  subtitles_url: string | null;
  event_name: string | null;
  event_date: string | null;
  event_year: number | null;
  program: string | null;
  institution_type: GalleryInstitutionType | null;
  organization_name: string | null;
  location: string | null;
  status: GalleryItemStatus;
  show_in_central_gallery: boolean;
  central_clearance_status: GalleryClearanceStatus | null;
  central_clearance_expires_at: string | null;
  published_at: string | null;
  expires_at: string | null;
  placements: GallerySectorPlacementInput[];
}

export interface GallerySectorFormInput {
  title: string;
  description: string | null;
  card_image_url: string | null;
  topic_options: string[];
  sort_order: number;
  is_active: boolean;
}

export interface GallerySectorCreateInput extends GallerySectorFormInput {
  slug: string;
  group_name: string;
}
