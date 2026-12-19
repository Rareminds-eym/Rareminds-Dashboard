import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';
import type { Json } from '../integrations/supabase/types';
import type {
  GalleryAuditAction,
  GalleryAuditLog,
  GalleryItem,
  GalleryItemFormInput,
  GalleryItemSectorPlacement,
  GalleryItemStatus,
  GallerySector,
  GallerySectorCreateInput,
  GallerySectorFormInput,
} from '../types/gallery';

const GALLERY_KEYS = {
  sectors: ['gallery', 'sectors'] as const,
  items: ['gallery', 'items'] as const,
  auditLogs: ['gallery', 'audit-logs'] as const,
};

function isHttpsUrl(value: string | null | undefined): boolean {
  if (!value) return true;
  return /^https:\/\/.+/.test(value.trim());
}

function validateItemInput(input: GalleryItemFormInput): string | null {
  if (!input.title.trim()) return 'Title is required.';

  if (input.media_type === 'photo') {
    if (!input.image_url?.trim()) return 'Photo image URL is required.';
    if (!isHttpsUrl(input.image_url)) return 'Image URL must start with https://.';
    if (input.status === 'published' && !input.alt_text?.trim()) {
      return 'Alt text is required before publishing a photo.';
    }
  } else {
    if (!input.video_url?.trim()) return 'Video URL is required.';
    if (!isHttpsUrl(input.video_url)) return 'Video URL must start with https://.';
    if (!input.thumbnail_url?.trim()) return 'Video thumbnail URL is required.';
    if (!isHttpsUrl(input.thumbnail_url)) return 'Thumbnail URL must start with https://.';
    if (!input.video_provider) return 'Video provider is required.';
    if (!isHttpsUrl(input.subtitles_url)) return 'Subtitles URL must start with https://.';
  }

  if (input.expires_at && input.published_at) {
    if (new Date(input.expires_at) <= new Date(input.published_at)) {
      return 'Expiry date must be after publish date.';
    }
  }

  return null;
}

export function useGallerySectors() {
  return useQuery({
    queryKey: GALLERY_KEYS.sectors,
    queryFn: async (): Promise<GallerySector[]> => {
      const { data, error } = await supabase
        .from('gallery_sectors')
        .select('*')
        .order('sort_order', { ascending: true });
      if (error) throw new Error(error.message);
      return (data ?? []) as GallerySector[];
    },
  });
}

export function useGalleryItems() {
  return useQuery({
    queryKey: GALLERY_KEYS.items,
    queryFn: async (): Promise<GalleryItem[]> => {
      const [itemsRes, placementsRes] = await Promise.all([
        supabase
          .from('gallery_items')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('gallery_item_sectors')
          .select(
            'item_id, sector_id, topics, sort_order, is_featured, clearance_status, clearance_scope, clearance_expires_at, revoked_at, assigned_at, updated_at',
          )
          .order('sort_order', { ascending: true }),
      ]);

      if (itemsRes.error) throw new Error(itemsRes.error.message);
      if (placementsRes.error) throw new Error(placementsRes.error.message);

      const placementsByItem = new Map<string, GalleryItemSectorPlacement[]>();
      for (const row of (placementsRes.data ?? []) as GalleryItemSectorPlacement[]) {
        const list = placementsByItem.get(row.item_id) ?? [];
        list.push(row);
        placementsByItem.set(row.item_id, list);
      }

      return ((itemsRes.data ?? []) as GalleryItem[]).map((item) => ({
        ...item,
        placements: placementsByItem.get(item.id) ?? [],
      }));
    },
  });
}

export function useGalleryAuditLogs() {
  return useQuery({
    queryKey: GALLERY_KEYS.auditLogs,
    queryFn: async (): Promise<GalleryAuditLog[]> => {
      const { data, error } = await supabase
        .from('gallery_audit_logs')
        .select('id, item_id, actor_id, action, change_details, created_at, gallery_items(title)')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw new Error(error.message);
      return (data ?? []) as unknown as GalleryAuditLog[];
    },
  });
}

export function useGalleryMutations() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  const actorId = user?.email ?? user?.id ?? 'unknown-admin';

  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: GALLERY_KEYS.sectors }),
      queryClient.invalidateQueries({ queryKey: GALLERY_KEYS.items }),
      queryClient.invalidateQueries({ queryKey: GALLERY_KEYS.auditLogs }),
    ]);
  };

  const writeAuditLog = async (
    itemId: string,
    action: GalleryAuditAction,
    changeDetails: Record<string, unknown>,
  ) => {
    const { error } = await supabase.from('gallery_audit_logs').insert({
      item_id: itemId,
      actor_id: actorId,
      action,
      change_details: changeDetails as Json,
    });
    if (error) {
      console.warn('Gallery audit log insert failed:', error.message);
    }
  };

  const saveItem = useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id?: string;
      input: GalleryItemFormInput;
    }) => {
      const validationError = validateItemInput(input);
      if (validationError) throw new Error(validationError);

      const nowIso = new Date().toISOString();
      const publishedAt =
        input.status === 'published'
          ? input.published_at || nowIso
          : input.published_at;

      const eventYear = input.event_date
        ? new Date(`${input.event_date}T00:00:00Z`).getUTCFullYear()
        : input.event_year;

      const isPhoto = input.media_type === 'photo';
      const itemPayload = {
        media_type: input.media_type,
        title: input.title.trim(),
        caption: input.caption?.trim() || null,
        alt_text: input.alt_text?.trim() || null,
        image_url: isPhoto ? input.image_url?.trim() || null : null,
        video_url: isPhoto ? null : input.video_url?.trim() || null,
        thumbnail_url: input.thumbnail_url?.trim() || null,
        video_provider: isPhoto ? null : input.video_provider,
        subtitles_url: isPhoto ? null : input.subtitles_url?.trim() || null,
        duration_seconds: null,
        event_name: input.event_name?.trim() || null,
        event_date: input.event_date || null,
        event_year: eventYear || null,
        program: input.program?.trim() || null,
        institution_type: input.institution_type || null,
        organization_name: input.organization_name?.trim() || null,
        location: input.location?.trim() || null,
        status: input.status,
        show_in_central_gallery: input.show_in_central_gallery,
        central_clearance_status: input.central_clearance_status,
        central_clearance_expires_at: input.central_clearance_expires_at || null,
        published_at: publishedAt,
        expires_at: input.expires_at || null,
      };

      let savedId = id;
      if (id) {
        const { error } = await supabase
          .from('gallery_items')
          .update(itemPayload)
          .eq('id', id);
        if (error) throw new Error(error.message);
      } else {
        const { data, error } = await supabase
          .from('gallery_items')
          .insert(itemPayload)
          .select('id')
          .single();
        if (error) throw new Error(error.message);
        savedId = data.id;
      }

      if (!savedId) throw new Error('Failed to determine saved gallery item ID.');

      // Sync sector placements
      const { error: delError } = await supabase
        .from('gallery_item_sectors')
        .delete()
        .eq('item_id', savedId);
      if (delError) throw new Error(delError.message);

      if (input.placements.length > 0) {
        const placementRows = input.placements.map((p) => ({
          item_id: savedId!,
          sector_id: p.sector_id,
          topics: p.topics,
          sort_order: Math.max(0, p.sort_order),
          is_featured: p.is_featured,
          clearance_status: p.clearance_status,
          clearance_scope: p.clearance_scope || null,
          clearance_expires_at: p.clearance_expires_at || null,
          clearance_reviewer:
            p.clearance_reviewer?.trim() ||
            (p.clearance_status === 'approved' ? actorId : null),
          clearance_evidence_ref: p.clearance_evidence_ref?.trim() || null,
          revoked_at: p.clearance_status === 'revoked' ? nowIso : null,
        }));

        const { error: insError } = await supabase
          .from('gallery_item_sectors')
          .insert(placementRows);
        if (insError) throw new Error(insError.message);
      }

      const auditAction: GalleryAuditAction =
        input.status === 'revoked'
          ? 'revoke'
          : input.status === 'published'
            ? 'publish'
            : 'tag_change';

      await writeAuditLog(savedId, auditAction, {
        title: itemPayload.title,
        status: itemPayload.status,
        sectors_count: input.placements.length,
        is_update: Boolean(id),
      });

      return savedId;
    },
    onSuccess: async (_, variables) => {
      await invalidateAll();
      toast({
        title: variables.id ? 'Gallery item updated' : 'Gallery item created',
        description: 'Changes are saved and synced.',
      });
    },
    onError: (err: Error) => {
      toast({
        variant: 'destructive',
        title: 'Save failed',
        description: err.message,
      });
    },
  });

  const updateItemStatus = useMutation({
    mutationFn: async ({
      item,
      status,
    }: {
      item: GalleryItem;
      status: GalleryItemStatus;
    }) => {
      if (status === 'published' && item.media_type === 'photo' && !item.alt_text?.trim()) {
        throw new Error('Add alt text before publishing this photo.');
      }

      const updates: Record<string, unknown> = { status };
      if (status === 'published' && !item.published_at) {
        updates.published_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('gallery_items')
        .update(updates)
        .eq('id', item.id);
      if (error) throw new Error(error.message);

      const action: GalleryAuditAction =
        status === 'published'
          ? 'publish'
          : status === 'revoked'
            ? 'revoke'
            : 'tag_change';
      await writeAuditLog(item.id, action, {
        previous_status: item.status,
        new_status: status,
      });
    },
    onSuccess: async () => {
      await invalidateAll();
      toast({ title: 'Status updated' });
    },
    onError: (err: Error) => {
      toast({
        variant: 'destructive',
        title: 'Status update failed',
        description: err.message,
      });
    },
  });

  const deleteItem = useMutation({
    mutationFn: async (item: GalleryItem) => {
      const { error } = await supabase
        .from('gallery_items')
        .delete()
        .eq('id', item.id);

      if (error) {
        // gallery_audit_logs has ON DELETE RESTRICT; preserve audit trail by revoking & removing placements
        if (error.code === '23503') {
          await supabase
            .from('gallery_item_sectors')
            .delete()
            .eq('item_id', item.id);
          const { error: revokeError } = await supabase
            .from('gallery_items')
            .update({ status: 'revoked', show_in_central_gallery: false })
            .eq('id', item.id);
          if (revokeError) throw new Error(revokeError.message);
          await writeAuditLog(item.id, 'remove', {
            soft_removed: true,
            reason: 'Audit history preserved',
          });
          return { softRemoved: true };
        }
        throw new Error(error.message);
      }

      return { softRemoved: false };
    },
    onSuccess: async (res) => {
      await invalidateAll();
      toast({
        title: res.softRemoved ? 'Item removed from gallery' : 'Item deleted',
        description: res.softRemoved
          ? 'Unpublished and detached from all sectors while preserving audit history.'
          : 'Gallery item permanently deleted.',
      });
    },
    onError: (err: Error) => {
      toast({
        variant: 'destructive',
        title: 'Delete failed',
        description: err.message,
      });
    },
  });

  const updateSector = useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: string;
      input: GallerySectorFormInput;
    }) => {
      if (!input.title.trim()) throw new Error('Sector title is required.');
      if (!Number.isInteger(input.sort_order) || input.sort_order < 0) {
        throw new Error('Sort order must be 0 or greater.');
      }
      if (!isHttpsUrl(input.card_image_url)) {
        throw new Error('Sector card image URL must start with https://.');
      }

      const { data: conflict, error: conflictError } = await supabase
        .from('gallery_sectors')
        .select('id, title')
        .eq('sort_order', input.sort_order)
        .neq('id', id)
        .maybeSingle();
      if (conflictError) throw new Error(conflictError.message);
      if (conflict) {
        throw new Error(
          `Sort order ${input.sort_order} is already assigned to "${conflict.title}".`,
        );
      }

      const { error } = await supabase
        .from('gallery_sectors')
        .update({
          title: input.title.trim(),
          description: input.description?.trim() || null,
          card_image_url: input.card_image_url?.trim() || null,
          topic_options: input.topic_options,
          sort_order: input.sort_order,
          is_active: input.is_active,
        })
        .eq('id', id);

      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await invalidateAll();
      toast({
        title: 'Sector updated',
        description: 'Sector card and settings saved.',
      });
    },
    onError: (err: Error) => {
      toast({
        variant: 'destructive',
        title: 'Sector update failed',
        description: err.message,
      });
    },
  });

  const createSector = useMutation({
    mutationFn: async (input: GallerySectorCreateInput) => {
      const slug = input.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      if (!slug) throw new Error('Valid sector slug is required.');
      if (!input.title.trim()) throw new Error('Sector title is required.');
      if (!input.group_name.trim()) throw new Error('Group name is required.');
      if (!Number.isInteger(input.sort_order) || input.sort_order < 0) {
        throw new Error('Sort order must be 0 or greater.');
      }
      if (!isHttpsUrl(input.card_image_url)) {
        throw new Error('Sector card image URL must start with https://.');
      }

      const { data: conflict, error: conflictError } = await supabase
        .from('gallery_sectors')
        .select('id, title')
        .eq('sort_order', input.sort_order)
        .maybeSingle();
      if (conflictError) throw new Error(conflictError.message);
      if (conflict) {
        throw new Error(
          `Sort order ${input.sort_order} is already assigned to "${conflict.title}".`,
        );
      }

      const { error } = await supabase.from('gallery_sectors').insert({
        slug,
        title: input.title.trim(),
        group_name: input.group_name.trim(),
        description: input.description?.trim() || null,
        card_image_url: input.card_image_url?.trim() || null,
        parent_path: `/gallery/${slug}`,
        gallery_path: `/gallery/${slug}`,
        topic_options: input.topic_options,
        sort_order: input.sort_order,
        is_active: input.is_active,
      });

      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await invalidateAll();
      toast({
        title: 'Sector created',
        description: 'New sector card is now available on the Website.',
      });
    },
    onError: (err: Error) => {
      toast({
        variant: 'destructive',
        title: 'Create sector failed',
        description: err.message,
      });
    },
  });

  const deleteSector = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('gallery_sectors')
        .delete()
        .eq('id', id);
      if (error) {
        if (error.code === '23503') {
          throw new Error(
            'Remove or unassign media items from this sector first (or toggle it Hidden).',
          );
        }
        throw new Error(error.message);
      }
    },
    onSuccess: async () => {
      await invalidateAll();
      toast({ title: 'Sector deleted' });
    },
    onError: (err: Error) => {
      toast({
        variant: 'destructive',
        title: 'Delete sector failed',
        description: err.message,
      });
    },
  });

  return {
    saveItem,
    updateItemStatus,
    deleteItem,
    createSector,
    updateSector,
    deleteSector,
  };
}
