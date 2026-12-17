'use client';

import { RuntimeQueuesTable } from '@/src/features/admin/RuntimeQueuesTable';
import { Layers } from 'lucide-react';

export default function AdminQueuesPage() {
  return (
    <div className="w-full p-4 md:p-6 space-y-6">
      <div className="flex flex-col gap-1 border-b pb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">
              Giám sát Hàng đợi Runtime (System Queues)
            </h1>
            <p className="text-xs text-muted-foreground">
              Theo dõi tình trạng hoạt động và độ tải của các tiến trình xử lý ngầm trong hệ thống
            </p>
          </div>
        </div>
      </div>

      <RuntimeQueuesTable />
    </div>
  );
}

