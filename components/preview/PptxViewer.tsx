'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface PptxViewerProps {
  data: ArrayBuffer | Blob;
}

export function PptxViewer({ data }: PptxViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const renderPptx = async () => {
      try {
        setLoading(true);
        setError(null);
        if (!containerRef.current) return;

        containerRef.current.innerHTML = '';
        // Dynamically import pptx-preview on the client
        const pptxModule = await import('pptx-preview');
        const initPreview = (pptxModule as any).init || (pptxModule as any).default || pptxModule;

        if (typeof initPreview === 'function') {
          await initPreview(containerRef.current, data);
        } else if (typeof (pptxModule as any).render === 'function') {
          await (pptxModule as any).render(containerRef.current, data);
        } else {
          throw new Error('Thư viện pptx-preview không cung cấp API khởi tạo hợp lệ');
        }

        if (isMounted) {
          setLoading(false);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err?.message || 'Không thể render trình chiếu PPTX');
          setLoading(false);
        }
      }
    };

    renderPptx();
    return () => {
      isMounted = false;
    };
  }, [data]);

  return (
    <div className="relative w-full h-full min-h-[450px]">
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-xs z-10 text-muted-foreground gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <span className="text-xs">Đang nạp trình chiếu PowerPoint (PPTX)...</span>
        </div>
      )}
      {error && (
        <div className="p-6 bg-destructive/10 border border-destructive/20 rounded-md text-xs text-destructive text-center">
          {error}
        </div>
      )}
      <div
        ref={containerRef}
        className="pptx-container w-full overflow-auto max-h-[75vh] p-4 bg-muted/10 border border-border rounded-lg"
      />
    </div>
  );
}
