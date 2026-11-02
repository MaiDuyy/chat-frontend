'use client';

import { useState } from 'react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Brain,
  ChevronDown,
  Wrench,
  CheckCircle2,
  Clock,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AgentStepRecord } from '@/src/utils/streamTypes';

export interface AgentTimelineProps {
  steps?: AgentStepRecord[];
  isThinking?: boolean;
  thoughtContent?: string;
  className?: string;
}

export function AgentTimeline({
  steps = [],
  isThinking = false,
  thoughtContent = '',
  className,
}: AgentTimelineProps) {
  const [isOpen, setIsOpen] = useState(isThinking || steps.length > 0);

  if (!isThinking && steps.length === 0 && !thoughtContent) {
    return null;
  }

  return (
    <div className={cn('mb-3 rounded-lg border border-border/80 bg-muted/30 overflow-hidden', className)}>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-medium text-foreground hover:bg-muted/50 transition-colors">
          <div className="flex items-center gap-2">
            {isThinking ? (
              <div className="flex items-center justify-center w-5 h-5 rounded-md bg-primary/10 text-primary">
                <Brain className="w-3.5 h-3.5 animate-pulse text-primary" />
              </div>
            ) : (
              <div className="flex items-center justify-center w-5 h-5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
            )}
            <span className="font-semibold text-xs">
              {isThinking
                ? 'Agent đang suy nghĩ & phân tích công cụ...'
                : `Quy trình suy luận (${steps.length > 0 ? `${steps.length} bước` : 'Hoàn tất'})`}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-muted-foreground text-[11px]">
            <span>{isOpen ? 'Thu gọn' : 'Xem chi tiết'}</span>
            <ChevronDown
              className={cn(
                'w-3.5 h-3.5 transition-transform duration-200',
                isOpen && 'rotate-180'
              )}
            />
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent className="border-t border-border/60 px-4 py-3 text-xs space-y-3 bg-background/50">
          {/* Deep Thought Streaming Content */}
          {thoughtContent && (
            <div className="p-2.5 rounded-md bg-muted/40 border border-border/40 font-mono text-[11px] leading-relaxed text-muted-foreground whitespace-pre-wrap">
              {thoughtContent}
              {isThinking && (
                <span className="inline-block w-1.5 h-3.5 bg-primary ml-1 animate-pulse align-middle" />
              )}
            </div>
          )}

          {/* Executed Steps & Tool Calls */}
          {steps.length > 0 && (
            <div className="space-y-2 border-l-2 border-border pl-3 ml-1.5">
              {steps.map((step, idx) => {
                const toolName = (step as any).tool_name || (step as any).tool || 'Tool Execution';
                const status = (step as any).status || 'done';

                return (
                  <div key={idx} className="relative group">
                    <div className="absolute -left-[19px] top-1 w-2.5 h-2.5 rounded-full bg-border border-2 border-background group-hover:bg-primary transition-colors" />
                    <div className="flex items-center gap-2">
                      <Wrench className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="font-semibold text-foreground text-xs">
                        {toolName}
                      </span>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        #{step.iteration || idx + 1}
                      </span>
                    </div>

                    {step.thought && (
                      <p className="text-muted-foreground text-[11px] mt-0.5 leading-normal">
                        {step.thought}
                      </p>
                    )}

                    {(step as any).result && (
                      <div className="mt-1 p-2 rounded bg-muted/60 font-mono text-[10px] text-muted-foreground overflow-x-auto max-h-32">
                        {typeof (step as any).result === 'object'
                          ? JSON.stringify((step as any).result, null, 2)
                          : String((step as any).result)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
