'use client';

import { RichMarkdownContent } from '@/components/markdown';

interface MarkdownContentProps {
  content: string;
  className?: string;
  isInverted?: boolean;
}

export function MarkdownContent({
  content,
  className,
  isInverted = false,
}: MarkdownContentProps) {
  return (
    <RichMarkdownContent
      content={content}
      className={className}
      isInverted={isInverted}
    />
  );
}
