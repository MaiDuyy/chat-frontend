'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, Download, FileText, AlertCircle } from 'lucide-react';
import { resolvePreviewKind, sniffPreview, FilePreviewKind } from '@/src/utils/filePreview';

const PdfViewer = dynamic(
  () => import('./PdfViewer').then((m) => m.PdfViewer),
  { ssr: false }
);
const DocxViewer = dynamic(
  () => import('./DocxViewer').then((m) => m.DocxViewer),
  { ssr: false }
);
const SheetViewer = dynamic(
  () => import('./SheetViewer').then((m) => m.SheetViewer),
  { ssr: false }
);
const PptxViewer = dynamic(
  () => import('./PptxViewer').then((m) => m.PptxViewer),
  { ssr: false }
);
const RichMarkdownContent = dynamic(
  () => import('@/components/markdown/RichMarkdownContent').then((m) => m.RichMarkdownContent),
  { ssr: false }
);

interface DocumentPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  url?: string;
  ext?: string;
}

export function DocumentPreviewModal({
  open,
  onOpenChange,
  title,
  url,
  ext: explicitExt,
}: DocumentPreviewModalProps) {
  const [data, setData] = useState<ArrayBuffer | null>(null);
  const [textData, setTextData] = useState<string>('');
  const [kind, setKind] = useState<FilePreviewKind>('unsupported');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !url) {
      setData(null);
      setTextData('');
      setKind('unsupported');
      return;
    }

    let isMounted = true;
    const fetchFile = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(url);
        if (!res.ok) {
          throw new Error(`Tải tệp thất bại: HTTP ${res.status}`);
        }

        const buffer = await res.arrayBuffer();
        if (!isMounted) return;

        setData(buffer);

        // Xác định loại định dạng tệp
        const fileExt = explicitExt || title.split('.').pop() || '';
        let resolvedKind = resolvePreviewKind(fileExt);

        if (resolvedKind === 'unsupported') {
          const sniff = sniffPreview(new Uint8Array(buffer));
          resolvedKind = sniff.kind;
        }

        setKind(resolvedKind);

        if (resolvedKind === 'text' || resolvedKind === 'markdown' || resolvedKind === 'mermaid' || resolvedKind === 'html') {
          const text = new TextDecoder('utf-8').decode(buffer);
          setTextData(text);
        }

        setLoading(false);
      } catch (err: any) {
        if (isMounted) {
          setError(err?.message || 'Không thể tải nội dung tệp');
          setLoading(false);
        }
      }
    };

    fetchFile();
    return () => {
      isMounted = false;
    };
  }, [open, url, title, explicitExt]);

  const handleDownload = () => {
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = title || 'document';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-6">
        <DialogHeader className="flex flex-row items-center justify-between border-b pb-3 pr-6">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            <DialogTitle className="text-base font-semibold truncate max-w-md">
              {title}
            </DialogTitle>
          </div>
          {url && (
            <Button
              variant="outline"
              size="xs"
              onClick={handleDownload}
              className="gap-1.5 text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tải xuống</span>
            </Button>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-auto py-4">
          {loading && (
            <div className="flex flex-col items-center justify-center p-16 text-muted-foreground gap-3">
              <Loader2 className="w-7 h-7 animate-spin text-primary" />
              <span className="text-xs">Đang tải và chuẩn bị nội dung tài liệu...</span>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center justify-center p-8 bg-destructive/10 border border-destructive/20 rounded-lg text-center space-y-2">
              <AlertCircle className="w-8 h-8 text-destructive" />
              <p className="text-sm font-semibold text-destructive">{error}</p>
            </div>
          )}

          {!loading && !error && data && (
            <>
              {kind === 'pdf' && <PdfViewer data={data} />}
              {kind === 'docx' && <DocxViewer data={data} />}
              {kind === 'excel' && (
                <SheetViewer
                  data={data}
                  isCsv={title.toLowerCase().endsWith('.csv') || explicitExt === 'csv'}
                />
              )}
              {kind === 'pptx' && <PptxViewer data={data} />}
              {(kind === 'markdown' || kind === 'mermaid') && (
                <div className="p-4 border rounded-lg bg-card">
                  <RichMarkdownContent content={textData} />
                </div>
              )}
              {kind === 'text' && (
                <pre className="p-4 rounded-lg bg-muted/30 border border-border font-mono text-xs overflow-auto max-h-[70vh]">
                  {textData}
                </pre>
              )}
              {kind === 'image' && (
                <div className="flex justify-center p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={title}
                    className="max-h-[70vh] rounded-md object-contain shadow-xs border"
                  />
                </div>
              )}
              {kind === 'unsupported' && (
                <div className="flex flex-col items-center justify-center p-12 text-center space-y-4 bg-muted/20 border border-dashed rounded-lg">
                  <FileText className="w-12 h-12 text-muted-foreground/60" />
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      Không có bản xem trước trực tuyến
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      Định dạng này chưa hỗ trợ đọc trực tiếp trong trình duyệt. Vui lòng tải xuống máy để mở.
                    </p>
                  </div>
                  {url && (
                    <Button onClick={handleDownload} className="gap-2 text-xs">
                      <Download className="w-4 h-4" />
                      <span>Tải về tệp gốc</span>
                    </Button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
