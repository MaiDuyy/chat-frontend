'use client';

import { useGetDocumentsQuery } from '@/src/redux/feature/knowledgeApi';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Activity,
  CheckCircle2,
  AlertCircle,
  Clock,
  Loader2,
  RefreshCw,
  Layers,
  Database,
  FileText,
} from 'lucide-react';

export function RuntimeQueuesTable() {
  const { data: documents = [], isLoading, refetch } = useGetDocumentsQuery();

  const pendingDocs = documents.filter((d) => d.status === 'PENDING');
  const processingDocs = documents.filter((d) => d.status === 'PROCESSING');
  const completedDocs = documents.filter((d) => d.status === 'COMPLETED');
  const failedDocs = documents.filter((d) => d.status === 'FAILED');

  const activeQueues = [
    {
      name: 'Hàng đợi Phân tích Cú pháp (Parser Queue)',
      status: 'ACTIVE',
      running: processingDocs.filter((d) => d.processingStage === 'PARSING' || !d.processingStage).length,
      pending: pendingDocs.length,
      icon: FileText,
      color: 'text-blue-500',
    },
    {
      name: 'Hàng đợi Cắt Mảnh Ngữ Nghĩa (Chunking Queue)',
      status: 'ACTIVE',
      running: processingDocs.filter((d) => d.processingStage === 'CHUNKING').length,
      pending: 0,
      icon: Layers,
      color: 'text-indigo-500',
    },
    {
      name: 'Hàng đợi Vector Hóa (Embedding Queue)',
      status: 'ACTIVE',
      running: processingDocs.filter((d) => d.processingStage === 'EMBEDDING').length,
      pending: 0,
      icon: Database,
      color: 'text-purple-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 border shadow-xs bg-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Đang xử lý (Running)
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">{processingDocs.length}</p>
            </div>
            <Loader2 className={`w-6 h-6 text-primary ${processingDocs.length > 0 ? 'animate-spin' : 'opacity-40'}`} />
          </div>
        </Card>

        <Card className="p-4 border shadow-xs bg-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Chờ thực thi (Pending)
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">{pendingDocs.length}</p>
            </div>
            <Clock className="w-6 h-6 text-amber-500 opacity-70" />
          </div>
        </Card>

        <Card className="p-4 border shadow-xs bg-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Thành công (Done)
              </p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                {completedDocs.length}
              </p>
            </div>
            <CheckCircle2 className="w-6 h-6 text-emerald-500 opacity-70" />
          </div>
        </Card>

        <Card className="p-4 border shadow-xs bg-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Thất bại (Failed)
              </p>
              <p className="text-2xl font-bold text-destructive mt-1">{failedDocs.length}</p>
            </div>
            <AlertCircle className="w-6 h-6 text-destructive opacity-70" />
          </div>
        </Card>
      </div>

      {/* Queue Workers Monitor */}
      <Card className="p-5 border shadow-xs bg-card space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">
              Tiến trình công nhân hàng đợi (Runtime Workers)
            </h3>
          </div>
          <Button
            variant="outline"
            size="xs"
            onClick={() => refetch()}
            disabled={isLoading}
            className="gap-1.5 text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </Button>
        </div>

        <div className="space-y-3">
          {activeQueues.map((q, idx) => {
            const Icon = q.icon;
            return (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-lg border border-border/80 bg-muted/20"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-md bg-background border ${q.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-foreground">{q.name}</p>
                    <p className="text-[10px] text-muted-foreground">
                      Trạng thái điều phối: {q.status}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{q.running} tác vụ đang chạy</span>
                  </div>
                  {q.pending > 0 && (
                    <Badge variant="outline" className="text-[10px] text-amber-600 bg-amber-50">
                      {q.pending} chờ
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

