'use client';

import { useGetDocumentByIdQuery } from '@/src/redux/feature/knowledgeApi';
import { EmptyState } from '@/components/enterprise/EmptyState';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
    FileText,
    ChevronLeft,
    Loader2,
    Clock,
    Info,
    Eye,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { useState } from 'react';
import { WikiContent } from '@/app/wiki/components/WikiContent';
import { DocumentPreviewModal } from '@/components/preview/DocumentPreviewModal';

interface DocumentPreviewProps {
    documentId: string;
    showChunks?: boolean;
    className?: string;
}

export function DocumentPreview({
    documentId,
    className,
}: DocumentPreviewProps) {
    const router = useRouter();
    const [rawPreviewOpen, setRawPreviewOpen] = useState(false);

    const { data: doc, isLoading } = useGetDocumentByIdQuery(documentId);

    const formatSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 space-y-4">
                <div className="relative">
                    <div className="w-16 h-16 rounded-full border-4 border-primary/10 border-t-primary animate-spin" />
                    <FileText className="w-6 h-6 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <div className="text-center">
                    <h3 className="font-semibold text-foreground">Đang tải tài liệu</h3>
                    <p className="text-sm text-muted-foreground">Đang chuẩn bị bản xem trước...</p>
                </div>
            </div>
        );
    }

    if (!doc) {
        return (
            <EmptyState
                icon={FileText}
                title="Không tìm thấy tài liệu"
                description="Tài liệu có thể đã bị xóa hoặc di chuyển. Vui lòng kiểm tra cơ sở dữ liệu tri thức của bạn."
                action={{ label: 'Quay lại cơ sở dữ liệu tri thức', onClick: () => router.push('/knowledge') }}
            />
        );
    }

    return (
        <div className={cn('space-y-4', className)}>
            {/* Action Bar */}
            <div className="flex items-center justify-between pb-1">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.back()}
                    className="text-muted-foreground hover:text-foreground gap-1.5 pl-0 hover:bg-transparent text-xs"
                >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Cơ sở dữ liệu tri thức
                </Button>
                
                <div className="flex items-center gap-1.5">
                    <Button
                        variant="outline"
                        size="xs"
                        onClick={() => setRawPreviewOpen(true)}
                        className="gap-1.5 text-xs h-7"
                    >
                        <Eye className="w-3.5 h-3.5 text-primary" />
                        <span>Xem tệp gốc</span>
                    </Button>
                    <Badge variant="outline" className="bg-muted text-muted-foreground border-border text-[10px] rounded-sm px-1.5 py-0">
                        {doc.documentType?.toUpperCase() || 'DOCUMENT'}
                    </Badge>
                </div>
            </div>

            {/* Document Title Section */}
            <div className="flex items-center gap-3">
                <h1 className="text-sm font-semibold tracking-tight text-foreground truncate max-w-sm">
                    {doc.fileName}
                </h1>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1 font-medium text-muted-foreground">
                        <Clock className="w-3 h-3" /> Đã thêm {doc.createdAt ? format(new Date(doc.createdAt), 'dd/MM/yyyy') : ''}
                    </span>
                    <Separator orientation="vertical" className="h-3" />
                    <span className="flex items-center gap-1">
                        <Info className="w-3 h-3" /> {formatSize(doc.fileSize || 0)}
                    </span>
                </div>
            </div>

            {/* Content Area */}
            <main className="space-y-4">
                <div className="bg-white border border-border rounded-md shadow-sm overflow-hidden flex flex-col min-h-[500px]">
                    <header className="px-5 py-3.5 border-b border-border flex items-center justify-between bg-muted/20 shrink-0">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-primary/10 rounded-md flex items-center justify-center text-primary shrink-0 border border-primary/20">
                                <FileText className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                                <h2 className="text-xs font-bold text-foreground leading-tight truncate">
                                    Toàn văn tài liệu
                                </h2>
                                <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider mt-0.5">
                                    Hiển thị nội dung đầy đủ liền mạch từ dữ liệu gốc
                                </p>
                            </div>
                        </div>
                    </header>
                    
                    <div className="flex-1 p-5 lg:p-6 overflow-y-auto max-h-[calc(100vh-200px)]">
                        <div className="max-w-3xl mx-auto">
                            <div className="select-text selection:bg-primary/20">
                                {doc.markdownContent ? (
                                    <WikiContent markdown={doc.markdownContent} />
                                ) : (
                                    <div className="text-center py-12 text-muted-foreground text-sm">
                                        Tài liệu này không có nội dung văn bản toàn văn hoặc đang được xử lý.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <DocumentPreviewModal
                open={rawPreviewOpen}
                onOpenChange={setRawPreviewOpen}
                title={doc.fileName}
                url={`/api/documents/${doc.id}/raw`}
            />
        </div>
    );
}
