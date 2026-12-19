import { useMemo, useState } from 'react';
import {
  Clock,
  Edit,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Layers,
  Play,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  Video,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../../components/ui/alert';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';
import { Input } from '../../components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import {
  useGalleryAuditLogs,
  useGalleryItems,
  useGalleryMutations,
  useGallerySectors,
} from '../../hooks/useGallery';
import { useUserRole } from '../../hooks/useUserRole';
import type { GalleryItem, GalleryItemStatus } from '../../types/gallery';
import { AuditLogsTab } from './components/AuditLogsTab';
import { MediaFormModal } from './components/MediaFormModal';
import { SectorsTab } from './components/SectorsTab';
import { resolveGalleryMediaUrl } from '../../lib/media-url';

const STATUS_BADGE: Record<GalleryItemStatus, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  published: 'default',
  approved: 'secondary',
  draft: 'outline',
  pending_review: 'secondary',
  unpublished: 'outline',
  revoked: 'destructive',
};

const STATUS_BADGE_CLASS: Partial<Record<GalleryItemStatus, string>> = {
  draft: 'border-amber-500 bg-amber-500 text-white hover:bg-amber-500',
  unpublished: 'border-rose-600 bg-rose-600 text-white hover:bg-rose-600',
};

function getEmbedVideoUrl(
  provider: GalleryItem['video_provider'],
  rawUrl: string | null,
): string | null {
  if (!rawUrl || !provider || provider === 'hosted') return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (provider === 'youtube') {
      let id: string | null = null;
      if (host === 'youtu.be') {
        id = parsed.pathname.split('/').filter(Boolean)[0] ?? null;
      } else if (
        host === 'youtube.com' ||
        host === 'm.youtube.com' ||
        host === 'youtube-nocookie.com'
      ) {
        if (parsed.pathname === '/watch') {
          id = parsed.searchParams.get('v');
        } else {
          const parts = parsed.pathname.split('/').filter(Boolean);
          if (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') {
            id = parts[1] ?? null;
          }
        }
      }
      if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) {
        return `https://www.youtube.com/embed/${id}?rel=0`;
      }
      return null;
    }

    if (provider === 'vimeo') {
      if (host === 'vimeo.com' || host === 'player.vimeo.com') {
        const parts = parsed.pathname.split('/').filter(Boolean);
        const id = host === 'player.vimeo.com' && parts[0] === 'video' ? parts[1] : parts[0];
        if (id && /^\d+$/.test(id)) {
          return `https://player.vimeo.com/video/${id}`;
        }
      }
      return null;
    }
  } catch {
    return null;
  }
  return null;
}

const GalleryPage = () => {
  const { userRole, loading: roleLoading } = useUserRole();
  const isAdmin = userRole === 'owner' || userRole === 'admin';

  const { data: sectors = [], isLoading: sectorsLoading } = useGallerySectors();
  const { data: items = [], isLoading: itemsLoading } = useGalleryItems();
  const { data: auditLogs = [], isLoading: logsLoading } = useGalleryAuditLogs();
  const { saveItem, updateItemStatus, deleteItem, createSector, updateSector, deleteSector } =
    useGalleryMutations();

  const [activeTab, setActiveTab] = useState<'media' | 'sectors' | 'audit'>('sectors');
  const [search, setSearch] = useState('');
  const [sectorFilter, setSectorFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [previewItem, setPreviewItem] = useState<GalleryItem | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const sectorTitleById = useMemo(
    () => new Map(sectors.map((s) => [s.id, s.title])),
    [sectors],
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter !== 'all' && item.media_type !== typeFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (
        sectorFilter !== 'all' &&
        !(item.placements ?? []).some((p) => p.sector_id === sectorFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return `${item.title} ${item.caption ?? ''} ${item.organization_name ?? ''} ${item.location ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [items, search, sectorFilter, typeFilter, statusFilter]);

  if (!roleLoading && !isAdmin) {
    return (
      <div className="mx-auto max-w-2xl py-12">
        <Alert variant="destructive">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Admin Access Required</AlertTitle>
          <AlertDescription>
            Only Dashboard owners and admins can manage the Rareminds Gallery.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const openCreate = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const openEdit = (item: GalleryItem) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const navBtnClass = (active: boolean) =>
    `relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 sm:px-5 sm:py-2.5 ${
      active
        ? 'bg-white text-slate-900 shadow-lg shadow-slate-200/50 dark:bg-slate-700 dark:text-white dark:shadow-slate-800/50'
        : 'text-slate-600 hover:bg-white/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700/50 dark:hover:text-white'
    }`;

  return (
    <div className="min-h-screen">
      {/* Sticky Header matching Blog & Events */}
      <header className="sticky top-0 z-40 border-b border-slate-200/50 bg-white/80 backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-900/80">
        <div className="px-4 py-4 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Gallery Management
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Upload photos & videos, manage sector cards, and publish to Rareminds Website
              </p>
            </div>

            {/* Pill Navigation */}
            <div className="flex flex-wrap items-center gap-1 rounded-2xl bg-slate-100/60 p-1 dark:bg-slate-800/60 sm:rounded-full">
              <button
                type="button"
                onClick={() => setActiveTab('sectors')}
                className={navBtnClass(activeTab === 'sectors')}
              >
                <Layers className="h-4 w-4" />
                <span>Sector Cards</span>
                <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs dark:bg-slate-600">
                  {sectors.length}
                </span>
              </button>

              <button
                type="button"
                onClick={openCreate}
                className="relative flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all duration-300 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 sm:px-5 sm:py-2.5"
              >
                <Plus className="h-4 w-4" />
                <span>Add Media</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('media')}
                className={navBtnClass(activeTab === 'media')}
              >
                <Eye className="h-4 w-4" />
                <span>Media Library</span>
                <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs dark:bg-slate-600">
                  {items.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('audit')}
                className={navBtnClass(activeTab === 'audit')}
              >
                <Clock className="h-4 w-4" />
                <span>Audit Log</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'media' && (
          <div className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative">
                <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <Input
                  className="h-11 pl-10 text-sm sm:text-base"
                  placeholder="Search title, org, location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <Select value={sectorFilter} onValueChange={setSectorFilter}>
                <SelectTrigger className="h-11 text-sm sm:text-base">
                  <SelectValue placeholder="All Sectors" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sectors</SelectItem>
                  {sectors.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="h-11 text-sm sm:text-base">
                  <SelectValue placeholder="All Media" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="photo">Photos</SelectItem>
                  <SelectItem value="video">Videos</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-11 text-sm sm:text-base">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="unpublished">Unpublished</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Media Grid */}
          {itemsLoading || sectorsLoading ? (
            <p className="py-12 text-center text-base text-slate-500">Loading gallery...</p>
          ) : filteredItems.length === 0 ? (
            <Card>
              <CardContent className="py-14 text-center">
                <p className="text-base text-slate-500">
                  No gallery items match your filters. Click &ldquo;Add Media&rdquo; to upload.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => {
                const thumb = resolveGalleryMediaUrl(item.thumbnail_url ?? item.image_url);
                const isPublished = item.status === 'published';
                const showImage = Boolean(thumb) && !brokenImages[item.id];

                return (
                  <Card key={item.id} className="flex flex-col overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      aria-label={`Preview ${item.title}`}
                      className="group relative aspect-[4/3] w-full shrink-0 cursor-pointer overflow-hidden border-0 bg-slate-100 p-0 text-left"
                    >
                      {showImage ? (
                        <img
                          src={thumb!}
                          alt={item.alt_text ?? item.title}
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                          }
                        />
                      ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-slate-400">
                          {item.media_type === 'video' ? (
                            <Video className="h-8 w-8" />
                          ) : (
                            <ImageIcon className="h-8 w-8" />
                          )}
                          {thumb && (
                            <span className="text-xs text-slate-400">
                              Preview unavailable
                            </span>
                          )}
                        </div>
                      )}

                      {item.media_type === 'video' && (
                        <span className="absolute left-1/2 top-1/2 z-[1] flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/65 text-white shadow-md transition-transform duration-200 group-hover:scale-110">
                          <Play className="ml-0.5 h-5 w-5 fill-white" />
                        </span>
                      )}

                      <Badge className="absolute left-2 top-2 bg-slate-900/80 text-white hover:bg-slate-900/80">
                        {item.media_type === 'video' ? 'Video' : 'Photo'}
                      </Badge>
                      <Badge
                        className={`absolute right-2 top-2 ${STATUS_BADGE_CLASS[item.status] ?? ''}`}
                        variant={STATUS_BADGE[item.status]}
                      >
                        {item.status}
                      </Badge>
                    </button>

                    <CardContent className="flex flex-1 flex-col justify-between gap-3 p-5">
                      <div className="space-y-3">
                        <div>
                          <h3 className="line-clamp-1 text-base font-semibold text-slate-900">
                            {item.title}
                          </h3>
                          <p className="line-clamp-1 text-sm text-slate-500">
                            {[item.organization_name, item.location, item.event_year]
                              .filter(Boolean)
                              .join(' • ') || 'No event metadata'}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {(item.placements ?? []).length === 0 ? (
                            <span className="text-sm text-amber-600">No sector assigned</span>
                          ) : (
                            (item.placements ?? []).map((p) => (
                              <Badge key={p.sector_id} variant="outline" className="text-xs">
                                {sectorTitleById.get(p.sector_id) ?? 'Sector'}
                              </Badge>
                            ))
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                        <Button
                          variant="outline"
                          className="h-9 px-3.5 text-sm"
                          onClick={() => openEdit(item)}
                        >
                          <Edit className="mr-1.5 h-4 w-4" />
                          Edit
                        </Button>

                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            title={isPublished ? 'Unpublish' : 'Publish'}
                            onClick={() =>
                              void updateItemStatus.mutateAsync({
                                item,
                                status: isPublished ? 'unpublished' : 'published',
                              })
                            }
                          >
                            {isPublished ? (
                              <EyeOff className="h-4 w-4 text-slate-600" />
                            ) : (
                              <Eye className="h-4 w-4 text-emerald-600" />
                            )}
                          </Button>

                          <Button
                            size="sm"
                            variant="ghost"
                            title="Delete"
                            onClick={() => {
                              if (window.confirm(`Remove "${item.title}" from gallery?`)) {
                                void deleteItem.mutateAsync(item);
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
          </div>
        )}

        {activeTab === 'sectors' && (
          <SectorsTab
            sectors={sectors}
            isSaving={
              createSector.isPending || updateSector.isPending || deleteSector.isPending
            }
            onCreateSector={(input) => createSector.mutateAsync(input)}
            onSaveSector={(payload) => updateSector.mutateAsync(payload)}
            onDeleteSector={(id) => deleteSector.mutateAsync(id)}
          />
        )}

        {activeTab === 'audit' && (
          <AuditLogsTab logs={auditLogs} isLoading={logsLoading} />
        )}
      </main>

      <MediaFormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        item={editingItem}
        sectors={sectors}
        isSaving={saveItem.isPending}
        onSave={(payload) => saveItem.mutateAsync(payload)}
      />

      {/* Media Preview Dialog */}
      <Dialog
        open={Boolean(previewItem)}
        onOpenChange={(open) => {
          if (!open) setPreviewItem(null);
        }}
      >
        <DialogContent className="max-h-[90vh] w-[95vw] max-w-4xl overflow-y-auto p-4 sm:p-6">
          {previewItem && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">
                    {previewItem.media_type === 'video' ? 'Video' : 'Photo'}
                  </Badge>
                  <Badge
                    className={STATUS_BADGE_CLASS[previewItem.status] ?? ''}
                    variant={STATUS_BADGE[previewItem.status]}
                  >
                    {previewItem.status}
                  </Badge>
                </div>
                <DialogTitle className="pt-1">{previewItem.title}</DialogTitle>
                {previewItem.caption && (
                  <DialogDescription>{previewItem.caption}</DialogDescription>
                )}
              </DialogHeader>

              <div className="mt-2 overflow-hidden rounded-xl bg-slate-950">
                {previewItem.media_type === 'photo' ? (
                  <img
                    src={resolveGalleryMediaUrl(
                      previewItem.image_url ?? previewItem.thumbnail_url,
                    )}
                    alt={previewItem.alt_text ?? previewItem.title}
                    className="max-h-[65vh] w-full object-contain"
                  />
                ) : previewItem.video_provider === 'hosted' && previewItem.video_url ? (
                  <video
                    src={resolveGalleryMediaUrl(previewItem.video_url)}
                    poster={
                      previewItem.thumbnail_url
                        ? resolveGalleryMediaUrl(previewItem.thumbnail_url)
                        : undefined
                    }
                    controls
                    autoPlay
                    className="aspect-video max-h-[65vh] w-full"
                  />
                ) : (
                  (() => {
                    const embed = getEmbedVideoUrl(
                      previewItem.video_provider,
                      previewItem.video_url,
                    );
                    if (!embed) {
                      return (
                        <div className="flex aspect-video items-center justify-center text-sm text-slate-300">
                          Video URL unavailable
                        </div>
                      );
                    }
                    return (
                      <iframe
                        src={embed}
                        title={previewItem.title}
                        className="aspect-video w-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    );
                  })()
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-slate-500">
                <span>
                  {[previewItem.organization_name, previewItem.location, previewItem.event_year]
                    .filter(Boolean)
                    .join(' • ') || 'No event metadata'}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const target = previewItem;
                    setPreviewItem(null);
                    openEdit(target);
                  }}
                >
                  <Edit className="mr-1.5 h-3.5 w-3.5" />
                  Edit Media
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default GalleryPage;
