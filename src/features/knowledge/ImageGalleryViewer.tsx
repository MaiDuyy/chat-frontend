'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  ZoomIn,
  ZoomOut,
  RotateCw,
  Copy,
  Check,
  Download,
  Image as ImageIcon,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';

export interface ImageAssetItem {
  id: string;
  name?: string;
  url: string;
  documentTitle?: string;
  createdAt?: string;
  dimensions?: string;
}

interface ImageGalleryViewerProps {
  images: ImageAssetItem[];
  onSelectImage?: (img: ImageAssetItem) => void;
}

export function ImageGalleryViewer({
  images,
  onSelectImage,
}: ImageGalleryViewerProps) {
  const [selectedImg, setSelectedImg] = useState<ImageAssetItem | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const handleOpen = (img: ImageAssetItem) => {
    setSelectedImg(img);
    setZoom(1);
    setRotation(0);
    onSelectImage?.(img);
  };

  const handleCopyMarkdown = (url: string, name?: string) => {
    const md = `![${name || 'Image'}](${url})`;
    navigator.clipboard.writeText(md);
    setCopied(true);
    toast.success('Đã sao chép mã Markdown hình ảnh!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full space-y-4">
      {images.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-16 border border-dashed rounded-lg text-center text-muted-foreground gap-2">
          <ImageIcon className="w-10 h-10 opacity-30" />
          <p className="text-sm font-semibold">Chưa có hình ảnh nào trong thư viện</p>
          <p className="text-xs text-muted-foreground">
            Các hình ảnh, sơ đồ và biểu đồ trích xuất từ tài liệu sẽ xuất hiện tại đây.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {images.map((img) => (
            <div
              key={img.id}
              onClick={() => handleOpen(img)}
              className="group relative aspect-square rounded-lg border border-border bg-muted/20 overflow-hidden cursor-pointer hover:border-primary/50 transition-all hover:shadow-md"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.name || 'Image'}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-end">
                <p className="text-[11px] font-semibold text-white truncate leading-tight">
                  {img.name || img.documentTitle || 'Hình ảnh'}
                </p>
                {img.documentTitle && (
                  <p className="text-[9px] text-white/80 truncate mt-0.5">
                    {img.documentTitle}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedImg && (
        <Dialog open={!!selectedImg} onOpenChange={(open) => !open && setSelectedImg(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-6">
            <DialogHeader className="flex flex-row items-center justify-between border-b pb-3 pr-6">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-primary" />
                <DialogTitle className="text-sm font-semibold truncate max-w-md">
                  {selectedImg.name || selectedImg.documentTitle || 'Chi tiết hình ảnh'}
                </DialogTitle>
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
                  className="h-7 text-xs"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </Button>
                <span className="w-10 text-center font-mono text-xs">{Math.round(zoom * 100)}%</span>
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
                  className="h-7 text-xs"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="h-7 text-xs ml-1"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => handleCopyMarkdown(selectedImg.url, selectedImg.name)}
                  className="gap-1.5 h-7 text-xs ml-1"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Đã chép' : 'Chép MD'}</span>
                </Button>
              </div>
            </DialogHeader>

            <div className="flex-1 overflow-auto flex items-center justify-center p-4 bg-muted/20 border rounded-lg min-h-[400px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedImg.url}
                alt={selectedImg.name || 'Image'}
                style={{
                  transform: `scale(${zoom}) rotate(${rotation}deg)`,
                  transition: 'transform 0.2s ease-out',
                }}
                className="max-h-[65vh] max-w-full object-contain rounded shadow-md"
              />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
