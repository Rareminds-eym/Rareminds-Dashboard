import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Link2, Loader2, Video } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Checkbox } from '../../../components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import { Textarea } from '../../../components/ui/textarea';
import { useToast } from '../../../hooks/use-toast';
import { resolveGalleryMediaUrl } from '../../../lib/media-url';
import { R2UploadButton, useGalleryUpload } from './R2UploadButton';
import type {
  GalleryClearanceStatus,
  GalleryItem,
  GalleryItemFormInput,
  GalleryItemStatus,
  GalleryMediaType,
  GallerySector,
  GallerySectorPlacementInput,
  GalleryVideoProvider,
} from '../../../types/gallery';

interface MediaFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: GalleryItem | null;
  sectors: GallerySector[];
  isSaving: boolean;
  onSave: (payload: { id?: string; input: GalleryItemFormInput }) => Promise<unknown>;
}

const STATUS_OPTIONS: Array<{ value: GalleryItemStatus; label: string }> = [
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'unpublished', label: 'Unpublished' },
];

const buildInitialForm = (item: GalleryItem | null): GalleryItemFormInput => {
  if (!item) {
    return {
      media_type: 'photo',
      title: '',
      caption: '',
      alt_text: '',
      image_url: '',
      video_url: '',
      thumbnail_url: '',
      video_provider: 'hosted',
      subtitles_url: '',
      event_name: '',
      event_date: '',
      event_year: new Date().getFullYear(),
      program: '',
      institution_type: null,
      organization_name: '',
      location: '',
      status: 'draft',
      show_in_central_gallery: false,
      central_clearance_status: 'approved',
      central_clearance_expires_at: null,
      published_at: null,
      expires_at: null,
      placements: [],
    };
  }

  return {
    media_type: item.media_type,
    title: item.title,
    caption: item.caption ?? '',
    alt_text: item.alt_text ?? '',
    image_url: item.image_url ?? '',
    video_url: item.video_url ?? '',
    thumbnail_url: item.thumbnail_url ?? '',
    video_provider: item.video_provider ?? 'hosted',
    subtitles_url: item.subtitles_url ?? '',
    event_name: item.event_name ?? '',
    event_date: item.event_date ?? '',
    event_year: item.event_year,
    program: item.program ?? '',
    institution_type: item.institution_type,
    organization_name: item.organization_name ?? '',
    location: item.location ?? '',
    status: item.status,
    show_in_central_gallery: item.show_in_central_gallery,
    central_clearance_status: item.central_clearance_status ?? 'approved',
    central_clearance_expires_at: item.central_clearance_expires_at,
    published_at: item.published_at,
    expires_at: item.expires_at,
    placements: (item.placements ?? []).map((p) => ({
      sector_id: p.sector_id,
      topics: p.topics ?? [],
      sort_order: p.sort_order ?? 0,
      is_featured: p.is_featured ?? false,
      clearance_status: p.clearance_status ?? 'approved',
      clearance_scope: p.clearance_scope,
      clearance_expires_at: p.clearance_expires_at,
      clearance_reviewer: p.clearance_reviewer,
      clearance_evidence_ref: p.clearance_evidence_ref,
    })),
  };
};

export const MediaFormModal = ({
  open,
  onOpenChange,
  item,
  sectors,
  isSaving,
  onSave,
}: MediaFormModalProps) => {
  const [form, setForm] = useState<GalleryItemFormInput>(() => buildInitialForm(item));
  const [uploadTarget, setUploadTarget] = useState<'image' | 'video' | 'thumbnail' | null>(null);
  const videoUrlInputRef = useRef<HTMLInputElement | null>(null);
  const { uploadFile, isUploading, progress } = useGalleryUpload();
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      setForm(buildInitialForm(item));
    }
  }, [open, item]);

  const handleR2Upload = async (
    file: File | undefined,
    target: 'image' | 'video' | 'thumbnail',
    folder: string,
  ) => {
    setUploadTarget(target);
    const url = await uploadFile(file, folder);
    setUploadTarget(null);
    if (!url) return;

    setForm((prev) => {
      if (target === 'image') return { ...prev, image_url: url };
      if (target === 'video') return { ...prev, video_url: url, video_provider: 'hosted' };
      return { ...prev, thumbnail_url: url };
    });
  };

  const toggleSector = (sectorId: string, checked: boolean) => {
    setForm((prev) => {
      if (checked) {
        if (prev.placements.some((p) => p.sector_id === sectorId)) return prev;
        const nextPlacement: GallerySectorPlacementInput = {
          sector_id: sectorId,
          topics: [],
          sort_order: 0,
          is_featured: false,
          clearance_status: 'approved',
        };
        return { ...prev, placements: [...prev.placements, nextPlacement] };
      }
      return {
        ...prev,
        placements: prev.placements.filter((p) => p.sector_id !== sectorId),
      };
    });
  };

  const updatePlacement = (
    sectorId: string,
    patch: Partial<GallerySectorPlacementInput>,
  ) => {
    setForm((prev) => ({
      ...prev,
      placements: prev.placements.map((p) =>
        p.sector_id === sectorId ? { ...p, ...patch } : p,
      ),
    }));
  };

  const toggleTopic = (sectorId: string, topic: string) => {
    const placement = form.placements.find((p) => p.sector_id === sectorId);
    if (!placement) return;
    const exists = placement.topics.includes(topic);
    updatePlacement(sectorId, {
      topics: exists
        ? placement.topics.filter((t) => t !== topic)
        : [...placement.topics, topic],
    });
  };

  const handleSubmit = async (publishNow?: boolean) => {
    const nextInput: GalleryItemFormInput = publishNow
      ? {
          ...form,
          status: 'published',
          published_at: form.published_at || new Date().toISOString(),
        }
      : form;
    await onSave({ id: item?.id, input: nextInput });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[90vh] overflow-y-auto p-5 sm:p-8"
        style={{ width: 'min(95vw, 1050px)', maxWidth: 'min(95vw, 1050px)' }}
      >
        <DialogHeader>
          <DialogTitle>{item ? 'Edit Gallery Media' : 'Add Gallery Media'}</DialogTitle>
          <DialogDescription>
            Upload photos or videos (or paste an https:// URL) and assign them to website
            sectors.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-2">
          {/* Media Type Selector */}
          <div className="grid grid-cols-2 gap-3">
            {(['photo', 'video'] as GalleryMediaType[]).map((type) => {
              const active = form.media_type === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, media_type: type }))}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium transition ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {type === 'photo' ? (
                    <ImageIcon className="h-4 w-4" />
                  ) : (
                    <Video className="h-4 w-4" />
                  )}
                  {type === 'photo' ? 'Photo' : 'Video'}
                </button>
              );
            })}
          </div>

          {/* Core Details */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="gallery-title">Title *</Label>
              <Input
                id="gallery-title"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., Campus Placement Drive 2026"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="gallery-caption">Caption</Label>
              <Textarea
                id="gallery-caption"
                rows={2}
                value={form.caption ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, caption: e.target.value }))}
                placeholder="Short description shown in the lightbox..."
              />
            </div>

            {form.media_type === 'photo' ? (
              <>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="gallery-image-url">Photo URL (https://) *</Label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      id="gallery-image-url"
                      className="min-w-0 flex-1"
                      value={form.image_url ?? ''}
                      onChange={(e) => setForm((p) => ({ ...p, image_url: e.target.value }))}
                      placeholder="https://media.rareminds.in/gallery/photos/..."
                    />
                    <R2UploadButton
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      isUploading={isUploading}
                      active={uploadTarget === 'image'}
                      progress={progress}
                      onFileSelect={(file) => void handleR2Upload(file, 'image', 'gallery/photos')}
                    />
                  </div>
                  {form.image_url && (
                    <img
                      src={resolveGalleryMediaUrl(form.image_url)}
                      alt={form.alt_text || form.title || 'Preview'}
                      className="mt-2 h-32 w-48 rounded-lg border object-cover"
                    />
                  )}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="gallery-alt">
                    Image Alt Text {form.status === 'published' ? '*' : '(required to publish)'}
                  </Label>
                  <Input
                    id="gallery-alt"
                    value={form.alt_text ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, alt_text: e.target.value }))}
                    placeholder="Describe the photo for accessibility and SEO"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Video Provider *</Label>
                  <Select
                    value={form.video_provider ?? 'hosted'}
                    onValueChange={(v) =>
                      setForm((p) => ({ ...p, video_provider: v as GalleryVideoProvider }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hosted">Hosted (R2 / MP4)</SelectItem>
                      <SelectItem value="youtube">YouTube</SelectItem>
                      <SelectItem value="vimeo">Vimeo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="gallery-video-url">
                    {form.video_provider === 'youtube'
                      ? 'YouTube Link (https://) *'
                      : form.video_provider === 'vimeo'
                        ? 'Vimeo Link (https://) *'
                        : 'Video URL (https://) *'}
                  </Label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      ref={videoUrlInputRef}
                      id="gallery-video-url"
                      className="min-w-0 flex-1"
                      value={form.video_url ?? ''}
                      onChange={(e) => setForm((p) => ({ ...p, video_url: e.target.value }))}
                      placeholder={
                        form.video_provider === 'youtube'
                          ? 'https://www.youtube.com/watch?v=... or https://youtu.be/...'
                          : form.video_provider === 'vimeo'
                            ? 'https://vimeo.com/...'
                            : 'https://media.rareminds.in/gallery/videos/...'
                      }
                    />
                    {form.video_provider === 'hosted' ? (
                      <R2UploadButton
                        accept="video/mp4,video/webm,video/quicktime"
                        isUploading={isUploading}
                        active={uploadTarget === 'video'}
                        progress={progress}
                        onFileSelect={(file) => void handleR2Upload(file, 'video', 'gallery/videos')}
                      />
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={async () => {
                          const current = form.video_url?.trim() ?? '';
                          if (current) {
                            if (!/^https:\/\/.+/.test(current)) {
                              toast({
                                variant: 'destructive',
                                title: 'Invalid link',
                                description: 'Video URL must start with https://',
                              });
                              videoUrlInputRef.current?.focus();
                              return;
                            }
                            toast({
                              title: 'Video link ready',
                              description: 'Link is valid and attached to this item.',
                            });
                            return;
                          }

                          try {
                            const clip = await navigator.clipboard.readText();
                            if (clip && /^https:\/\/.+/.test(clip.trim())) {
                              setForm((p) => ({ ...p, video_url: clip.trim() }));
                              toast({ title: 'Link pasted from clipboard' });
                              return;
                            }
                          } catch {
                            // Clipboard permission denied or unavailable; focus input instead
                          }

                          videoUrlInputRef.current?.focus();
                          toast({
                            title: 'Enter video link',
                            description: 'Paste or type your https:// YouTube or Vimeo link.',
                          });
                        }}
                      >
                        <Link2 className="mr-2 h-4 w-4" />
                        Add Link
                      </Button>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="gallery-thumb-url">Video Thumbnail URL (https://) *</Label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      id="gallery-thumb-url"
                      className="min-w-0 flex-1"
                      value={form.thumbnail_url ?? ''}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, thumbnail_url: e.target.value }))
                      }
                      placeholder="https://media.rareminds.in/gallery/thumbnails/..."
                    />
                    <R2UploadButton
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      isUploading={isUploading}
                      active={uploadTarget === 'thumbnail'}
                      progress={progress}
                      onFileSelect={(file) =>
                        void handleR2Upload(file, 'thumbnail', 'gallery/thumbnails')
                      }
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Event & Filter Metadata */}
          <div className="space-y-3 rounded-xl border border-slate-200 p-4">
            <h4 className="text-sm font-semibold text-slate-900">
              Website Event Details
            </h4>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <Label htmlFor="gallery-org">Organization / Name</Label>
                <Input
                  id="gallery-org"
                  value={form.organization_name ?? ''}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, organization_name: e.target.value }))
                  }
                  placeholder="e.g., Naan Mudhalvan"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="gallery-location">Location</Label>
                <Input
                  id="gallery-location"
                  value={form.location ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                  placeholder="e.g., Karnataka"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="gallery-year">Event Year</Label>
                <Input
                  id="gallery-year"
                  type="number"
                  min={2000}
                  max={2100}
                  value={form.event_year ?? ''}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      event_year: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                />
              </div>
            </div>
          </div>

          {/* Sector Assignments */}
          <div className="space-y-3 rounded-xl border border-slate-200 p-4">
            <h4 className="text-sm font-semibold text-slate-900">
              Sector Placements & Topics
            </h4>
            <div className="space-y-3">
              {sectors.map((sector) => {
                const placement = form.placements.find((p) => p.sector_id === sector.id);
                const selected = Boolean(placement);

                return (
                  <div
                    key={sector.id}
                    className={`rounded-lg border p-3 transition ${
                      selected ? 'border-slate-900 bg-slate-50/70' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                        <Checkbox
                          checked={selected}
                          onCheckedChange={(c) => toggleSector(sector.id, Boolean(c))}
                        />
                        {sector.title}
                      </label>

                      {selected && placement && (
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1.5">
                            <Label className="text-xs text-slate-500">Order</Label>
                            <Input
                              type="number"
                              min={0}
                              className="h-7 w-16 text-xs"
                              value={placement.sort_order}
                              onChange={(e) =>
                                updatePlacement(sector.id, {
                                  sort_order: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                            />
                          </div>

                          <Select
                            value={placement.clearance_status}
                            onValueChange={(v) =>
                              updatePlacement(sector.id, {
                                clearance_status: v as GalleryClearanceStatus,
                              })
                            }
                          >
                            <SelectTrigger className="h-7 w-28 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="approved">Approved</SelectItem>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="revoked">Revoked</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>

                    {selected && placement && sector.topic_options.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5 pl-6">
                        {sector.topic_options.map((topic) => {
                          const active = placement.topics.includes(topic);
                          return (
                            <button
                              key={topic}
                              type="button"
                              onClick={() => toggleTopic(sector.id, topic)}
                              className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition ${
                                active
                                  ? 'bg-slate-900 text-white'
                                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {topic}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Publishing Status */}
          <div className="rounded-xl border border-slate-200 p-4">
            <div className="space-y-1.5">
              <Label>Publishing Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm((p) => ({ ...p, status: v as GalleryItemStatus }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={form.status === 'published' || isSaving || isUploading}
            onClick={() => void handleSubmit(false)}
          >
            {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Save
          </Button>
          <Button
            type="button"
            disabled={form.status !== 'published' || isSaving || isUploading}
            onClick={() => void handleSubmit(true)}
          >
            {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Save & Publish
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
