'use client';

import { FileText, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { InlineCitationItem } from '@/src/utils/citationParser';

interface InlineCitationBadgeProps {
  item: InlineCitationItem;
  onClick?: (item: InlineCitationItem) => void;
  className?: string;
}

export function InlineCitationBadge({
  item,
  onClick,
  className,
}: InlineCitationBadgeProps) {
  const isWeb = item.type === 'web';
  const label = item.doc || item.title || (isWeb ? 'Nguồn web' : 'Tài liệu');

  return (
    <button
      type="button"
      onClick={() => onClick?.(item)}
      title={`${label}${item.chunk ? ` (đoạn ${item.chunk})` : ''}`}
      className={cn(
        'inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[10px] font-mono font-bold align-baseline cursor-pointer transition-all mx-0.5',
        'bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20',
        className
      )}
    >
      {isWeb ? (
        <Globe className="w-2.5 h-2.5 opacity-70" />
      ) : (
        <FileText className="w-2.5 h-2.5 opacity-70" />
      )}
      <span>[{item.index}]</span>
    </button>
  );
}
