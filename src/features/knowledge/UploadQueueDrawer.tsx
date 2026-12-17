'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/src/redux/store';
import {
  setQueueOpen,
  removeTask,
  clearCompletedTasks,
} from '@/src/redux/feature/uploadQueueSlice';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import {
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  X,
  FileText,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function UploadQueueDrawer() {
  const dispatch = useDispatch();
  const { tasks, isOpen } = useSelector((state: RootState) => state.uploadQueue);

  const pendingCount = tasks.filter((t) => t.status === 'pending' || t.status === 'uploading' || t.status === 'processing').length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  if (tasks.length === 0 && !isOpen) {
    return null;
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <>
      {/* Floating mini-pill in bottom-right if queue is closed but tasks exist */}
      {!isOpen && tasks.length > 0 && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <Button
            onClick={() => dispatch(setQueueOpen(true))}
            className="shadow-lg gap-2 text-xs font-semibold rounded-full px-4 h-9"
          >
            {pendingCount > 0 ? (
              <Loader2 className="w-4 h-4 animate-spin text-primary-foreground" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            )}
            <span>
              {pendingCount > 0
                ? `Đang tải lên ${pendingCount} tệp...`
                : `${completedCount} tệp đã hoàn tất`}
            </span>
          </Button>
        </div>
      )}

      {/* Main Drawer Sheet */}
      <Sheet open={isOpen} onOpenChange={(open) => dispatch(setQueueOpen(open))}>
        <SheetContent className="w-full sm:max-w-md flex flex-col p-6">
          <SheetHeader className="border-b pb-4 pr-6 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Upload className="w-5 h-5 text-primary" />
              <SheetTitle className="text-base font-semibold">
                Hàng đợi tải lên ({tasks.length})
              </SheetTitle>
            </div>
            {completedCount > 0 && (
              <Button
                variant="ghost"
                size="xs"
                onClick={() => dispatch(clearCompletedTasks())}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Dọn tệp xong
              </Button>
            )}
          </SheetHeader>

          <div className="flex-1 overflow-auto py-4 space-y-3">
            {tasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground gap-2">
                <Clock className="w-8 h-8 opacity-40" />
                <p className="text-xs">Không có tệp nào trong hàng đợi</p>
              </div>
            ) : (
              tasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3 rounded-lg border border-border bg-card shadow-xs space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-primary shrink-0" />
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground truncate max-w-[200px]" title={task.fileName}>
                          {task.fileName}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {formatSize(task.fileSize)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {task.status === 'uploading' && (
                        <div className="flex items-center gap-1 text-[11px] text-primary font-medium">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>{task.progress}%</span>
                        </div>
                      )}
                      {task.status === 'processing' && (
                        <div className="flex items-center gap-1 text-[11px] text-amber-600 font-medium animate-pulse">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Đang phân tích</span>
                        </div>
                      )}
                      {task.status === 'completed' && (
                        <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Xong</span>
                        </div>
                      )}
                      {task.status === 'failed' && (
                        <div className="flex items-center gap-1 text-[11px] text-destructive font-medium">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>Lỗi</span>
                        </div>
                      )}

                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => dispatch(removeTask(task.id))}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {task.status !== 'completed' && task.status !== 'failed' && (
                    <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-primary h-full transition-all duration-300"
                        style={{ width: `${Math.max(5, task.progress)}%` }}
                      />
                    </div>
                  )}

                  {task.error && (
                    <p className="text-[10px] text-destructive leading-tight bg-destructive/10 p-1.5 rounded">
                      {task.error}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
