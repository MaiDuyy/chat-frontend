"use client";

import React from "react";
import {
  History,
  RotateCcw,
  Calendar,
  User,
  FileText,
  GitCommit,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Eye,
  GitCompare,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  useGetWikiPageRevisionsQuery,
  useRevertWikiPageMutation,
  WikiPageRevision,
  WikiPage,
} from "@/src/redux/feature/mrpApi";
import { WikiDraftDiff } from "./WikiDraftDiff";
import { MarkdownContent } from "@/src/features/knowledge/MarkdownContent";
import { cn } from "@/lib/utils";

interface WikiRevisionDrawerProps {
  pageId?: number;
  pageTitle?: string;
  pageSlug?: string;
  currentVersion?: number;
  currentContent?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReverted?: (restoredPage: WikiPage) => void;
}

export function WikiRevisionDrawer({
  pageId,
  pageTitle,
  pageSlug,
  currentVersion = 1,
  currentContent = "",
  open,
  onOpenChange,
  onReverted,
}: WikiRevisionDrawerProps) {
  const {
    data: revisions = [],
    isLoading,
    isFetching,
    refetch,
  } = useGetWikiPageRevisionsQuery(pageId as number, {
    skip: !pageId || !open,
  });

  const [revertWikiPage, { isLoading: isReverting }] = useRevertWikiPageMutation();

  const [selectedRevId, setSelectedRevId] = React.useState<number | null>(null);
  const [activeTab, setActiveTab] = React.useState<"diff" | "preview">("diff");
  const [confirmRevertOpen, setConfirmRevertOpen] = React.useState(false);

  // Set default selected revision to the latest superseded revision or first available
  React.useEffect(() => {
    if (revisions.length > 0 && selectedRevId === null) {
      setSelectedRevId(revisions[0].id);
    }
  }, [revisions, selectedRevId]);

  const selectedRevision = React.useMemo(() => {
    if (!revisions.length) return null;
    return revisions.find((r) => r.id === selectedRevId) || revisions[0];
  }, [revisions, selectedRevId]);

  const handleRevert = async () => {
    if (!pageId || !selectedRevision) return;
    try {
      const restored = await revertWikiPage({
        pageId,
        revisionNumber: selectedRevision.revisionNumber,
      }).unwrap();

      toast.success(
        `Đã khôi phục trang "${restored.title}" về phiên bản v${selectedRevision.revisionNumber} thành công!`
      );
      setConfirmRevertOpen(false);
      refetch();
      if (onReverted) {
        onReverted(restored);
      }
    } catch (err: any) {
      console.error("[WikiRevisionDrawer] Revert error:", err);
      toast.error(
        err?.data?.message || "Không thể khôi phục phiên bản. Vui lòng thử lại sau."
      );
    }
  };

  const formatDate = (isoStr?: string) => {
    if (!isoStr) return "";
    try {
      const d = new Date(isoStr);
      return d.toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoStr;
    }
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-4xl p-0 flex flex-col h-full bg-background border-l border-border"
        >
          {/* Header */}
          <SheetHeader className="px-6 py-4 border-b border-border bg-muted/20 shrink-0">
            <div className="flex items-center justify-between pr-8">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <SheetTitle className="text-base font-semibold leading-tight">
                    Lịch sử phiên bản
                  </SheetTitle>
                  <SheetDescription className="text-xs text-muted-foreground line-clamp-1">
                    {pageTitle || pageSlug || "Trang Wiki"}
                  </SheetDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="font-mono text-xs">
                  Hiện tại: v{currentVersion}
                </Badge>
              </div>
            </div>
          </SheetHeader>

          {/* Main Layout */}
          {isLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-muted-foreground gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <p className="text-xs">Đang tải lịch sử phiên bản...</p>
            </div>
          ) : revisions.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-muted-foreground gap-3">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <History className="w-6 h-6 text-muted-foreground/60" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  Chưa có lịch sử phiên bản
                </p>
                <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                  Trang này hiện đang ở phiên bản ban đầu (v{currentVersion}). Khi trang được
                  cập nhật từ bản nháp MRP, các snapshot phiên bản sẽ xuất hiện tại đây.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
              {/* Revision List Sidebar */}
              <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-border bg-muted/10 flex flex-col shrink-0">
                <div className="px-4 py-2.5 border-b border-border bg-muted/30 flex items-center justify-between text-xs font-medium text-muted-foreground">
                  <span>Các phiên bản ({revisions.length})</span>
                  {isFetching && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
                  )}
                </div>
                <ScrollArea className="flex-1">
                  <div className="p-3 space-y-2">
                    {revisions.map((rev) => {
                      const isSelected = selectedRevision?.id === rev.id;
                      const isCurrent = rev.revisionNumber === currentVersion;
                      return (
                        <button
                          key={rev.id}
                          onClick={() => setSelectedRevId(rev.id)}
                          className={cn(
                            "w-full text-left p-3 rounded-lg border transition-all text-xs flex flex-col gap-1.5",
                            isSelected
                              ? "bg-primary/10 border-primary text-foreground shadow-xs"
                              : "bg-card border-border hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold text-foreground flex items-center gap-1.5">
                              <GitCommit className="w-3.5 h-3.5 text-primary" />
                              v{rev.revisionNumber}
                            </span>
                            {isCurrent && (
                              <Badge
                                variant="secondary"
                                className="text-[10px] px-1.5 py-0 h-4 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                              >
                                Đang hoạt động
                              </Badge>
                            )}
                          </div>

                          {rev.changeSummary && (
                            <p className="line-clamp-2 text-[11px] text-foreground/80 font-normal">
                              {rev.changeSummary}
                            </p>
                          )}

                          <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1 border-t border-border/40">
                            <span className="flex items-center gap-1 truncate max-w-[130px]">
                              <User className="w-3 h-3 shrink-0" />
                              {rev.revisedBy || "Hệ thống"}
                            </span>
                            <span className="flex items-center gap-1 shrink-0">
                              <Calendar className="w-3 h-3" />
                              {formatDate(rev.createdAt).split(" ")[0]}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </ScrollArea>
              </div>

              {/* Revision Detail & Diff Pane */}
              <div className="flex-1 flex flex-col min-h-0 bg-background overflow-hidden">
                {selectedRevision ? (
                  <>
                    {/* Action & Info Bar */}
                    <div className="px-6 py-3 border-b border-border bg-muted/15 flex flex-wrap items-center justify-between gap-3 shrink-0">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-bold text-foreground">
                          Phiên bản v{selectedRevision.revisionNumber}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(selectedRevision.createdAt)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Tabs
                          value={activeTab}
                          onValueChange={(v) => setActiveTab(v as "diff" | "preview")}
                        >
                          <TabsList className="h-8">
                            <TabsTrigger value="diff" className="text-xs px-2.5 h-7 gap-1.5">
                              <GitCompare className="w-3.5 h-3.5" />
                              So sánh (Diff)
                            </TabsTrigger>
                            <TabsTrigger value="preview" className="text-xs px-2.5 h-7 gap-1.5">
                              <Eye className="w-3.5 h-3.5" />
                              Xem nội dung
                            </TabsTrigger>
                          </TabsList>
                        </Tabs>

                        {selectedRevision.revisionNumber !== currentVersion && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setConfirmRevertOpen(true)}
                            disabled={isReverting}
                            className="h-8 text-xs gap-1.5 border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
                          >
                            {isReverting ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <RotateCcw className="w-3.5 h-3.5" />
                            )}
                            Khôi phục v{selectedRevision.revisionNumber}
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* View Area */}
                    <div className="flex-1 overflow-y-auto p-6">
                      {activeTab === "diff" ? (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between bg-muted/40 p-2.5 rounded-lg border border-border text-xs text-muted-foreground">
                            <span>
                              Đang so sánh:{" "}
                              <strong className="text-foreground">
                                v{selectedRevision.revisionNumber} (Cũ)
                              </strong>{" "}
                              với{" "}
                              <strong className="text-foreground">
                                v{currentVersion} (Hiện tại)
                              </strong>
                            </span>
                          </div>

                          <WikiDraftDiff
                            oldText={selectedRevision.content}
                            newText={currentContent}
                            mode="unified"
                          />
                        </div>
                      ) : (
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                          <h2 className="text-lg font-bold mb-4">
                            {selectedRevision.title}
                          </h2>
                          <MarkdownContent content={selectedRevision.content} />
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center p-8 text-xs text-muted-foreground">
                    Chọn một phiên bản từ danh sách bên trái để xem chi tiết.
                  </div>
                )}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Confirmation Dialog for Reverting */}
      <AlertDialog open={confirmRevertOpen} onOpenChange={setConfirmRevertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Xác nhận khôi phục phiên bản v{selectedRevision?.revisionNumber}?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs leading-relaxed text-muted-foreground space-y-2">
              <p>
                Thao tác này sẽ áp dụng lại nội dung của phiên bản{" "}
                <strong>v{selectedRevision?.revisionNumber}</strong> làm nội dung hiện tại
                của trang Wiki.
              </p>
              <p>
                Một phiên bản snapshot mới (v{currentVersion + 1}) sẽ được tự động tạo lập để
                ghi nhận lịch sử khôi phục. Nội dung hiện tại sẽ không bị mất.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isReverting}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRevert}
              disabled={isReverting}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              {isReverting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                  Đang khôi phục...
                </>
              ) : (
                "Đồng ý khôi phục"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

