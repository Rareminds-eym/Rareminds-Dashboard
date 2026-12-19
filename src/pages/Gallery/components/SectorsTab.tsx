import { useEffect, useState } from 'react';
import { ImageIcon, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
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
import { Switch } from '../../../components/ui/switch';
import { Textarea } from '../../../components/ui/textarea';
import { resolveGalleryMediaUrl } from '../../../lib/media-url';
import { R2UploadButton, useGalleryUpload } from './R2UploadButton';
import type {
  GallerySector,
  GallerySectorCreateInput,
  GallerySectorFormInput,
} from '../../../types/gallery';

interface SectorsTabProps {
  sectors: GallerySector[];
  isSaving: boolean;
  onCreateSector: (input: GallerySectorCreateInput) => Promise<unknown>;
  onSaveSector: (payload: { id: string; input: GallerySectorFormInput }) => Promise<unknown>;
  onDeleteSector: (id: string) => Promise<unknown>;
}

const toSlug = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const parseTopics = (text: string) =>
  text
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

const SectorCardEditor = ({
  sector,
  allSectors,
  isSaving,
  onSave,
  onDelete,
}: {
  sector: GallerySector;
  allSectors: GallerySector[];
  isSaving: boolean;
  onSave: (payload: { id: string; input: GallerySectorFormInput }) => Promise<unknown>;
  onDelete: (id: string) => Promise<unknown>;
}) => {
  const [title, setTitle] = useState(sector.title);
  const [description, setDescription] = useState(sector.description ?? '');
  const [cardImageUrl, setCardImageUrl] = useState(sector.card_image_url ?? '');
  const [topicsText, setTopicsText] = useState(sector.topic_options.join(', '));
  const [sortOrder, setSortOrder] = useState(Math.max(0, sector.sort_order));
  const [isActive, setIsActive] = useState(sector.is_active);
  const { uploadFile, isUploading, progress } = useGalleryUpload();

  useEffect(() => {
    setTitle(sector.title);
    setDescription(sector.description ?? '');
    setCardImageUrl(sector.card_image_url ?? '');
    setTopicsText(sector.topic_options.join(', '));
    setSortOrder(Math.max(0, sector.sort_order));
    setIsActive(sector.is_active);
  }, [sector]);

  const parsedTopics = parseTopics(topicsText);

  const duplicateOrderSector = allSectors.find(
    (s) => s.id !== sector.id && s.sort_order === sortOrder,
  );

  const isDirty =
    title.trim() !== sector.title.trim() ||
    (description.trim() || null) !== (sector.description?.trim() || null) ||
    (cardImageUrl.trim() || null) !== (sector.card_image_url?.trim() || null) ||
    sortOrder !== Math.max(0, sector.sort_order) ||
    isActive !== sector.is_active ||
    parsedTopics.join('\0') !== sector.topic_options.join('\0');

  const handleUpload = async (file: File | undefined) => {
    const url = await uploadFile(file, 'gallery/sectors', 'Sector card image uploaded');
    if (url) setCardImageUrl(url);
  };

  const handleSave = async () => {
    await onSave({
      id: sector.id,
      input: {
        title,
        description: description || null,
        card_image_url: cardImageUrl || null,
        topic_options: parsedTopics,
        sort_order: sortOrder,
        is_active: isActive,
      },
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle className="text-xl">{sector.title}</CardTitle>
          <p className="mt-0.5 text-sm text-slate-500">
            {sector.group_name} · /gallery/{sector.slug}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isDirty && (
            <Badge
              variant="outline"
              className="border-amber-300 bg-amber-50 px-3 py-1 text-xs text-amber-700"
            >
              Unsaved changes
            </Badge>
          )}
          <Badge variant={isActive ? 'default' : 'secondary'} className="px-3 py-1 text-xs">
            {isActive ? 'Active' : 'Hidden'}
          </Badge>
          <Switch checked={isActive} onCheckedChange={setIsActive} />
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex flex-col gap-5 sm:flex-row">
          <div className="flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-slate-100 sm:w-64">
            {cardImageUrl ? (
              <img
                src={resolveGalleryMediaUrl(cardImageUrl)}
                alt={title}
                className="h-full w-full object-cover"
              />
            ) : (
              <ImageIcon className="h-10 w-10 text-slate-400" />
            )}
          </div>

          <div className="flex-1 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Hub Card Image URL (https://)</Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  className="h-11 min-w-0 flex-1 text-base"
                  value={cardImageUrl}
                  onChange={(e) => setCardImageUrl(e.target.value)}
                  placeholder="https://media.rareminds.in/gallery/sectors/..."
                />
                <R2UploadButton
                  accept="image/jpeg,image/png,image/webp"
                  className="h-11 px-4 text-sm"
                  isUploading={isUploading}
                  progress={progress}
                  onFileSelect={(file) => void handleUpload(file)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-sm font-medium">Title</Label>
                <Input
                  className="h-11 text-base"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Sort Order</Label>
                <Input
                  className={`h-11 text-base ${duplicateOrderSector ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
                  type="number"
                  min={0}
                  value={String(sortOrder)}
                  onChange={(e) =>
                    setSortOrder(Math.max(0, Number(e.target.value) || 0))
                  }
                />
                {duplicateOrderSector && (
                  <p className="text-xs text-red-600">
                    Order {sortOrder} is already used by &ldquo;{duplicateOrderSector.title}&rdquo;.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm font-medium">Description</Label>
          <Textarea
            className="text-base"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm font-medium">Topic Chips (comma-separated)</Label>
          <Input
            className="h-11 text-base"
            value={topicsText}
            onChange={(e) => setTopicsText(e.target.value)}
            placeholder="e.g., Campus programs, Hackathons, Career-readiness activities"
          />
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <Button
            type="button"
            variant="ghost"
            className="h-10 px-4 text-sm text-red-600 hover:bg-red-50 hover:text-red-700"
            disabled={isSaving}
            onClick={() => {
              if (window.confirm(`Delete sector "${sector.title}"?`)) {
                void onDelete(sector.id);
              }
            }}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>

          <Button
            type="button"
            className="h-10 px-5 text-sm"
            disabled={!isDirty || Boolean(duplicateOrderSector) || isSaving || isUploading}
            onClick={() => void handleSave()}
          >
            <Save className="mr-2 h-4 w-4" />
            Save Sector
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export const SectorsTab = ({
  sectors,
  isSaving,
  onCreateSector,
  onSaveSector,
  onDeleteSector,
}: SectorsTabProps) => {
  const getNextAvailableOrder = () => {
    const used = new Set(sectors.map((s) => s.sort_order));
    let next = 0;
    while (used.has(next)) next += 1;
    return next;
  };

  const [addOpen, setAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [cardImageUrl, setCardImageUrl] = useState('');
  const [topicsText, setTopicsText] = useState('');
  const [sortOrder, setSortOrder] = useState(getNextAvailableOrder);
  const [isActive, setIsActive] = useState(true);
  const { uploadFile, isUploading, progress } = useGalleryUpload();

  const newOrderConflict = sectors.find((s) => s.sort_order === sortOrder);

  const resetForm = () => {
    setTitle('');
    setSlug('');
    setSlugEdited(false);
    setGroupName('');
    setDescription('');
    setCardImageUrl('');
    setTopicsText('');
    setSortOrder(getNextAvailableOrder());
    setIsActive(true);
  };

  const handleNewUpload = async (file: File | undefined) => {
    const url = await uploadFile(file, 'gallery/sectors', 'Sector card image uploaded');
    if (url) setCardImageUrl(url);
  };

  const handleCreate = async () => {
    await onCreateSector({
      title,
      slug: slug || toSlug(title),
      group_name: groupName || title,
      description: description || null,
      card_image_url: cardImageUrl || null,
      topic_options: parseTopics(topicsText),
      sort_order: sortOrder,
      is_active: isActive,
    });
    resetForm();
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Sector Hub Cards</h2>
          <p className="text-base text-slate-500">
            Manage cover images, titles, topics, or add a new sector to the Website gallery.
          </p>
        </div>
        <Button
          type="button"
          className="h-11 px-5 text-sm"
          onClick={() => {
            resetForm();
            setAddOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Sector
        </Button>
      </div>

      <div className="grid gap-4">
        {sectors.map((sector) => (
          <SectorCardEditor
            key={sector.id}
            sector={sector}
            allSectors={sectors}
            isSaving={isSaving}
            onSave={onSaveSector}
            onDelete={onDeleteSector}
          />
        ))}
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent
          className="max-h-[90vh] overflow-y-auto p-5 sm:p-8"
          style={{ width: 'min(95vw, 880px)', maxWidth: 'min(95vw, 880px)' }}
        >
          <DialogHeader>
            <DialogTitle>Add New Sector</DialogTitle>
            <DialogDescription>
              Create a new sector card that will appear in the Website /gallery carousel.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="new-sector-title">Title *</Label>
                <Input
                  id="new-sector-title"
                  value={title}
                  onChange={(e) => {
                    const next = e.target.value;
                    setTitle(next);
                    if (!slugEdited) setSlug(toSlug(next));
                  }}
                  placeholder="e.g., Skill Passport"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="new-sector-group">Group Label *</Label>
                <Input
                  id="new-sector-group"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g., Programs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="new-sector-slug">URL Slug *</Label>
                <Input
                  id="new-sector-slug"
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(e.target.value);
                  }}
                  placeholder="e.g., skill-passport"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="new-sector-order">Sort Order</Label>
                <Input
                  id="new-sector-order"
                  className={newOrderConflict ? 'border-red-500 focus-visible:ring-red-500' : ''}
                  type="number"
                  min={0}
                  value={String(sortOrder)}
                  onChange={(e) =>
                    setSortOrder(Math.max(0, Number(e.target.value) || 0))
                  }
                />
                {newOrderConflict && (
                  <p className="text-xs text-red-600">
                    Order {sortOrder} is already used by &ldquo;{newOrderConflict.title}&rdquo;.
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="new-sector-image">Hub Card Image URL (https://)</Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  id="new-sector-image"
                  className="min-w-0 flex-1"
                  value={cardImageUrl}
                  onChange={(e) => setCardImageUrl(e.target.value)}
                  placeholder="https://media.rareminds.in/gallery/sectors/..."
                />
                <R2UploadButton
                  accept="image/jpeg,image/png,image/webp"
                  isUploading={isUploading}
                  progress={progress}
                  onFileSelect={(file) => void handleNewUpload(file)}
                />
              </div>
              {cardImageUrl && (
                <img
                  src={resolveGalleryMediaUrl(cardImageUrl)}
                  alt={title || 'Sector preview'}
                  className="mt-2 h-28 w-48 rounded-lg border object-cover"
                />
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="new-sector-desc">Description</Label>
              <Textarea
                id="new-sector-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Approved photos and videos for this sector."
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="new-sector-topics">Topic Chips (comma-separated)</Label>
              <Input
                id="new-sector-topics"
                value={topicsText}
                onChange={(e) => setTopicsText(e.target.value)}
                placeholder="e.g., Workshops, Bootcamps, Showcases"
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2">
              <div>
                <p className="text-sm font-medium">Active on Website</p>
                <p className="text-xs text-slate-500">Show this card in the /gallery carousel</p>
              </div>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={Boolean(newOrderConflict) || isSaving || isUploading}
              onClick={() => void handleCreate()}
            >
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Create Sector
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
