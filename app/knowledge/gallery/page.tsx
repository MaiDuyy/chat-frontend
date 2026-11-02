'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RequirePermission } from '@/src/components/guards';
import { KNOWLEDGE_PERMISSIONS } from '@/src/lib/rbac/permissions';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Image as ImageIcon, Sparkles, RefreshCw } from 'lucide-react';
import { ImageGalleryViewer, ImageAssetItem } from '@/src/features/knowledge/ImageGalleryViewer';
import { useGetDocumentsQuery } from '@/src/redux/feature/knowledgeApi';

export default function KnowledgeGalleryPage() {
  const router = useRouter();
  const { data: documents = [], isLoading, refetch } = useGetDocumentsQuery();

  // Extract images from document markdown contents
  const images: ImageAssetItem[] = [];
  documents.forEach((doc) => {
    if (!doc.markdownContent) return;
    const imgRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    let match: RegExpExecArray | null;
    let count = 1;
    while ((match = imgRegex.exec(doc.markdownContent)) !== null) {
      const alt = match[1] || `Ảnh ${count++}`;
      const rawUrl = match[2];
      // Resolve image URL (support relative /api/wiki/images/raw or direct urls)
      const url = rawUrl.startsWith('http') || rawUrl.startsWith('/') ? rawUrl : `/api/wiki/images/raw/${rawUrl}`;
      images.push({
        id: `${doc.id}-${count}`,
        name: alt,
        url,
        documentTitle: doc.fileName,
        createdAt: doc.createdAt,
      });
    }
  });

  return (
    <RequirePermission permission={KNOWLEDGE_PERMISSIONS.READ}>
      <div className="w-full p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/knowledge')}
              className="gap-1.5 text-xs text-muted-foreground hover:text-foreground pl-0"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Quay lại Knowledge</span>
            </Button>
            <div className="h-4 w-px bg-border" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <ImageIcon className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-base font-bold text-foreground">
                  Thư viện hình ảnh tài liệu
                </h1>
                <p className="text-xs text-muted-foreground">
                  Tổng hợp {images.length} hình ảnh, sơ đồ và biểu đồ trích xuất từ cơ sở tri thức
                </p>
              </div>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isLoading}
            className="gap-1.5 text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </Button>
        </div>

        {/* Gallery Grid */}
        <ImageGalleryViewer images={images} />
      </div>
    </RequirePermission>
  );
}
