import { useRef } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { useR2Upload } from '../../../hooks/useR2Upload';
import { useToast } from '../../../hooks/use-toast';

export function useGalleryUpload() {
  const { upload, isUploading, progress } = useR2Upload();
  const { toast } = useToast();

  const uploadFile = async (
    file: File | undefined,
    folder: string,
    successTitle = 'Uploaded to R2',
  ): Promise<string | null> => {
    if (!file) return null;
    if (file.type === 'image/svg+xml') {
      toast({
        variant: 'destructive',
        title: 'Unsupported file type',
        description: 'SVG uploads are blocked for security. Use PNG, JPG, or WebP.',
      });
      return null;
    }

    const result = await upload(file, { folder });
    if (!result.success || !result.url) {
      toast({
        variant: 'destructive',
        title: 'Upload failed',
        description: result.error ?? 'Could not upload file to R2.',
      });
      return null;
    }

    toast({ title: successTitle });
    return result.url;
  };

  return { uploadFile, isUploading, progress };
}

interface R2UploadButtonProps {
  accept: string;
  isUploading: boolean;
  progress: number;
  active?: boolean;
  disabled?: boolean;
  className?: string;
  onFileSelect: (file: File | undefined) => void;
}

export const R2UploadButton = ({
  accept,
  isUploading,
  progress,
  active = true,
  disabled,
  className,
  onFileSelect,
}: R2UploadButtonProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const showProgress = isUploading && active;

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          onFileSelect(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <Button
        type="button"
        variant="outline"
        className={className}
        disabled={disabled ?? isUploading}
        onClick={() => inputRef.current?.click()}
      >
        {showProgress ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Upload className="mr-2 h-4 w-4" />
        )}
        {showProgress ? `${progress}%` : 'Upload'}
      </Button>
    </>
  );
};
