'use client';

import { AgentList } from '@/src/features/agents';
import { useSelector } from 'react-redux';
import { RootState } from '@/src/redux/store';
import { Bot, Sparkles } from 'lucide-react';

export default function AgentsPage() {
  const currentWorkspaceId = useSelector(
    (state: RootState) => state.workspace.currentWorkspaceId
  );

  return (
    <div className="w-full p-4 md:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-1 border-b pb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">
              Trung tâm kỹ năng Agent (Skills Hub)
            </h1>
            <p className="text-xs text-muted-foreground">
              Quản lý và tinh chỉnh các năng lực chuyên biệt cho AI Agent trong không gian làm việc
            </p>
          </div>
        </div>
      </div>

      {/* Main Agent List */}
      <AgentList workspaceId={currentWorkspaceId || undefined} />
    </div>
  );
}

