'use client';

import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useIngestDocumentMutation, useAiRefactorDocumentMutation, useGetRawDocumentQuery } from '@/src/redux/feature/knowledgeApi';
import { WikiContent } from '@/app/wiki/components/WikiContent';
import {
    FileText,
    Loader2,
    CheckCircle,
    Eye,
    Edit3,
    Split,
    AlertTriangle,
    Save,
    X,
    Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface MarkdownEditorModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialMarkdown: string;
    documentId: number;
    fileName: string;
    onSuccess?: () => void;
}

export function MarkdownEditorModal({
    isOpen,
    onClose,
    initialMarkdown,
    documentId,
    fileName,
    onSuccess
}: MarkdownEditorModalProps) {
    const [markdown, setMarkdown] = useState(initialMarkdown);
    const [viewMode, setViewMode] = useState<'split' | 'edit' | 'preview'>('split');
    const [previewTab, setPreviewTab] = useState<'markdown' | 'pdf'>('markdown');
    const [ingestDocument, { isLoading: isIngesting }] = useIngestDocumentMutation();
    const [aiRefactorDocument, { isLoading: isRefactoring }] = useAiRefactorDocumentMutation();

    const { data: rawBlob, isLoading: isPdfLoading } = useGetRawDocumentQuery(documentId.toString(), {
        skip: previewTab !== 'pdf',
    });

    const [pdfUrl, setPdfUrl] = useState<string | null>(null);

    useEffect(() => {
        if (rawBlob) {
            const url = URL.createObjectURL(rawBlob);
            setPdfUrl(url);
            return () => URL.revokeObjectURL(url);
        }
    }, [rawBlob]);

    useEffect(() => {
        setMarkdown(initialMarkdown);
    }, [initialMarkdown, isOpen]);

    const handleSaveAndIngest = async () => {
        if (!markdown.trim()) {
            toast.error('Nội dung Markdown không được để trống');
            return;
        }

        try {
            await ingestDocument({
                id: documentId,
                markdownContent: markdown
            }).unwrap();
            toast.success('Phê duyệt và lưu trữ tài liệu thành công!');
            if (onSuccess) onSuccess();
            onClose();
        } catch (err: any) {
            console.error('Ingest error:', err);
            toast.error(err.data?.message || 'Có lỗi xảy ra khi phê duyệt tài liệu');
        }
    };

    const handleAiRefactor = async () => {
        const textarea = document.getElementById('markdown-editor') as HTMLTextAreaElement;
        const selectedText = textarea ? markdown.substring(textarea.selectionStart, textarea.selectionEnd) : '';

        const isPartial = selectedText.length > 0;
        
        try {
            const res = await aiRefactorDocument({
                id: documentId,
                body: {
                    mode: isPartial ? 'PARTIAL' : 'FULL_DOCUMENT',
                    targetText: isPartial ? selectedText : undefined,
                }
            }).unwrap();
            
            setMarkdown(res.refactoredMarkdown);
            toast.success(isPartial ? 'Đã dùng AI sửa cấu trúc đoạn chọn!' : 'Đã dùng AI chuẩn hóa toàn bộ tài liệu!');
        } catch (err: any) {
            console.error('AI Refactor error:', err);
            toast.error(err.data?.message || 'Có lỗi xảy ra khi dùng AI');
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="w-full sm:max-w-[95vw] md:max-w-[90vw] lg:max-w-7xl h-[90vh] p-0 flex flex-col gap-0 overflow-hidden bg-card border border-border shadow-lg text-foreground rounded-lg">
                {/* Header */}
                <DialogHeader className="px-4 py-3 border-b border-border bg-muted/20 flex flex-row items-center justify-between space-y-0">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-md bg-primary/10 text-primary border border-primary/20">
                            <FileText className="w-4 h-4" />
                        </div>
                        <div>
                            <DialogTitle className="text-sm font-bold text-foreground flex items-center gap-1.5">
                                Biên tập & Phê duyệt cấu trúc tài liệu
                            </DialogTitle>
                            <p className="text-[10px] text-muted-foreground mt-0.5 max-w-2xl truncate font-mono">
                                File: {fileName} (ID: {documentId})
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* View Modes */}
                        <div className="flex items-center bg-muted p-0.5 rounded-md border border-border/60">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setViewMode('edit')}
                                className={cn(
                                    "rounded-[3px] px-2.5 py-1 h-7 text-[11px] font-semibold gap-1.5 transition-all text-muted-foreground hover:text-foreground hover:bg-transparent",
                                    viewMode === 'edit' && "bg-background text-foreground shadow-sm hover:bg-background"
                                )}
                            >
                                <Edit3 className="w-3 h-3" />
                                Chỉ sửa
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setViewMode('split')}
                                className={cn(
                                    "rounded-[3px] px-2.5 py-1 h-7 text-[11px] font-semibold gap-1.5 transition-all text-muted-foreground hover:text-foreground hover:bg-transparent",
                                    viewMode === 'split' && "bg-background text-foreground shadow-sm hover:bg-background"
                                )}
                            >
                                <Split className="w-3 h-3" />
                                Song song
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setViewMode('preview')}
                                className={cn(
                                    "rounded-[3px] px-2.5 py-1 h-7 text-[11px] font-semibold gap-1.5 transition-all text-muted-foreground hover:text-foreground hover:bg-transparent",
                                    viewMode === 'preview' && "bg-background text-foreground shadow-sm hover:bg-background"
                                )}
                            >
                                <Eye className="w-3 h-3" />
                                Xem trước
                            </Button>
                        </div>

                        <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={onClose}
                            className="rounded-md h-7 w-7 border border-border hover:bg-muted text-muted-foreground hover:text-foreground"
                        >
                            <X className="w-3.5 h-3.5" />
                        </Button>
                    </div>
                </DialogHeader>

                {/* Editor & Preview Area */}
                <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-2 bg-background">
                    {/* Left Pane: Editor */}
                    <div 
                        className={cn(
                            "flex flex-col border-r border-border h-full overflow-hidden bg-card",
                            viewMode === 'preview' && "hidden",
                            viewMode === 'edit' && "md:col-span-2 border-r-0"
                        )}
                    >
                        <div className="px-3 py-2 border-b border-border bg-muted/10 flex items-center justify-between text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">
                            <span>Markdown Editor (Có thể chỉnh sửa tiêu đề, bảng, danh sách)</span>
                            <span className="font-mono text-primary/70">{markdown.length} kí tự</span>
                        </div>
                        <div className="flex-1 relative p-3 overflow-hidden">
                            <textarea
                                id="markdown-editor"
                                value={markdown}
                                onChange={(e) => setMarkdown(e.target.value)}
                                placeholder="Nhập văn bản Markdown..."
                                className="w-full h-full bg-transparent text-foreground font-mono text-sm leading-relaxed resize-none focus:outline-none focus:ring-0 placeholder-muted-foreground/40 select-text overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-muted/30 scrollbar-track-transparent"
                                style={{ tabSize: 4 }}
                                disabled={isIngesting || isRefactoring}
                            />
                        </div>
                    </div>

                    {/* Right Pane: Live HTML Preview */}
                    <div 
                        className={cn(
                            "flex flex-col h-full overflow-hidden bg-muted/5",
                            viewMode === 'edit' && "hidden",
                            viewMode === 'preview' && "md:col-span-2"
                        )}
                    >
                        <div className="px-3 py-2 border-b border-border bg-muted/10 flex items-center justify-between text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">
                            <div className="flex gap-1.5 p-0.5 bg-muted rounded-md border border-border/50">
                                <button
                                    onClick={() => setPreviewTab('markdown')}
                                    className={cn(
                                        "px-2.5 py-0.5 rounded-[3px] text-[10px] font-semibold transition-all",
                                        previewTab === 'markdown' ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    Bản xem trước (Render HTML)
                                </button>
                                <button
                                    onClick={() => setPreviewTab('pdf')}
                                    className={cn(
                                        "px-2.5 py-0.5 rounded-[3px] text-[10px] font-semibold transition-all",
                                        previewTab === 'pdf' ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    Bản gốc (PDF)
                                </button>
                            </div>
                            <span className="flex items-center gap-1 text-[9px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50/80 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded-[3px] border border-emerald-100 dark:border-emerald-500/20 uppercase">
                                <CheckCircle className="w-2.5 h-2.5" /> Layout-Aware
                            </span>
                        </div>
                        <div className="flex-1 overflow-y-auto select-text pr-2 scrollbar-thin scrollbar-thumb-muted/30 scrollbar-track-transparent flex flex-col bg-background">
                            {previewTab === 'markdown' ? (
                                <div className="p-5 select-text pb-8">
                                {markdown ? (
                                    <WikiContent markdown={markdown} />
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-40 text-muted-foreground gap-1.5">
                                        <AlertTriangle className="w-6 h-6 opacity-20" />
                                        <span className="text-xs">Không có nội dung hiển thị</span>
                                    </div>
                                )}
                                </div>
                            ) : (
                                <div className="w-full h-full flex-1 bg-muted/10">
                                    {isPdfLoading ? (
                                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                                            <Loader2 className="w-6 h-6 animate-spin mb-2 text-primary" />
                                            <span className="text-xs">Đang tải bản gốc...</span>
                                        </div>
                                    ) : pdfUrl ? (
                                        <iframe 
                                            src={pdfUrl} 
                                            className="w-full h-full border-none" 
                                            title="PDF Preview"
                                        />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-1.5">
                                            <AlertTriangle className="w-6 h-6 opacity-20" />
                                            <span className="text-xs">Không thể tải bản gốc PDF</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer Controls */}
                <div className="px-4 py-3 border-t border-border bg-muted/20 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[11px] text-amber-700 dark:text-amber-500 bg-amber-500/5 border border-amber-500/20 px-3 py-1.5 rounded-md max-w-xl">
                        <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>Kiểm duyệt các đề mục H1, H2, H3 để đảm bảo cấu trúc cây phân cấp (Tree Hierarchy) chính xác.</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            onClick={handleAiRefactor}
                            className="rounded-md border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary h-8 text-xs px-3 font-semibold transition-all"
                            disabled={isIngesting || isRefactoring}
                        >
                            {isRefactoring ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                            ) : (
                                <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                            )}
                            ✨ AI Auto-Fix
                        </Button>
                        <Button
                            variant="outline"
                            onClick={onClose}
                            className="rounded-md border-border text-muted-foreground hover:bg-muted h-8 text-xs px-3"
                            disabled={isIngesting || isRefactoring}
                        >
                            Hủy bỏ
                        </Button>
                        <Button
                            onClick={handleSaveAndIngest}
                            className="rounded-md bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-sm gap-1.5 h-8 px-4 text-xs"
                            disabled={isIngesting || isRefactoring}
                        >
                            {isIngesting ? (
                                <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    Đang phân mảnh (Chunking)...
                                </>
                            ) : (
                                <>
                                    <Save className="w-3.5 h-3.5" />
                                    Phê duyệt & Cắt mảnh
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
