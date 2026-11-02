'use client';

import { useEffect, useRef, useState } from 'react';
import { renderAsync } from 'docx-preview';
import { Loader2 } from 'lucide-react';

interface DocxViewerProps {
  data: ArrayBuffer | Blob;
}

export function DocxViewer({ data }: DocxViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const renderDocx = async () => {
      try {
        setLoading(true);
        setError(null);
        if (!containerRef.current) return;

        containerRef.current.innerHTML = '';
        await renderAsync(data, containerRef.current, undefined, {
          className: 'docx-preview-wrapper',
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
          ignoreFonts: false,
          breakPages: true,
          experimental: false,
        });

        if (isMounted) {
          setLoading(false);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err?.message || 'Không thể hiển thị tài liệu DOCX');
          setLoading(false);
        }
      }
    };

    renderDocx();
    return () => {
      isMounted = false;
    };
  }, [data]);

  return (
    <div className="relative w-full h-full min-h-[500px]">
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-xs z-10 text-muted-foreground gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <span className="text-xs">Đang xử lý nội dung Word (DOCX)...</span>
        </div>
      )}
      {error && (
        <div className="p-6 bg-destructive/10 border border-destructive/20 rounded-md text-xs text-destructive text-center">
          {error}
        </div>
      )}
      <div
        ref={containerRef}
        className="docx-container w-full overflow-auto max-h-[75vh] p-4 bg-muted/10 border border-border rounded-lg"
      />
    </div>
  );
}
