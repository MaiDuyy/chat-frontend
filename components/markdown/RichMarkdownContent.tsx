'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import 'katex/dist/katex.min.css';
import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils';

const MermaidBlock = dynamic(
  () => import('./MermaidBlock').then((m) => m.MermaidBlock),
  { ssr: false }
);

export interface RichMarkdownContentProps {
  content: string;
  className?: string;
  isInverted?: boolean;
}

export function RichMarkdownContent({
  content,
  className,
  isInverted = false,
}: RichMarkdownContentProps) {
  return (
    <div
      className={cn(
        'prose max-w-none text-sm leading-relaxed text-justify',
        isInverted
          ? 'prose-invert text-muted-foreground'
          : 'prose-slate text-foreground dark:prose-invert dark:text-muted-foreground',
        className
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex, rehypeHighlight]}
        components={{
          h1: ({ node, ...props }) => (
            <h1
              className={cn(
                'text-xl font-extrabold mt-6 mb-3 border-b pb-2',
                isInverted
                  ? 'text-white border-slate-850'
                  : 'text-foreground border-border dark:text-white dark:border-border'
              )}
              {...props}
            />
          ),
          h2: ({ node, ...props }) => (
            <h2
              className={cn(
                'text-lg font-bold mt-5 mb-2.5',
                isInverted ? 'text-foreground' : 'text-foreground dark:text-foreground'
              )}
              {...props}
            />
          ),
          h3: ({ node, ...props }) => (
            <h3
              className={cn(
                'text-base font-bold mt-4 mb-2',
                isInverted ? 'text-foreground' : 'text-foreground dark:text-foreground'
              )}
              {...props}
            />
          ),
          p: ({ node, ...props }) => (
            <p className="mb-4 leading-relaxed" {...props} />
          ),
          ul: ({ node, ...props }) => (
            <ul className="list-disc pl-5 space-y-1 mb-4 text-muted-foreground" {...props} />
          ),
          ol: ({ node, ...props }) => (
            <ol className="list-decimal pl-5 space-y-1 mb-4 text-muted-foreground" {...props} />
          ),
          li: ({ node, ...props }) => <li className="pl-1" {...props} />,
          blockquote: ({ node, ...props }) => (
            <blockquote
              className={cn(
                'border-l-4 pl-4 italic my-4 py-2 pr-2 rounded-r-[4px]',
                isInverted
                  ? 'border-primary/40 text-muted-foreground bg-slate-900/40'
                  : 'border-primary/45 text-muted-foreground bg-muted/50 dark:border-primary/40 dark:bg-slate-900/40'
              )}
              {...props}
            />
          ),
          table: ({ node, ...props }) => (
            <div className="not-prose overflow-x-auto my-6 border rounded-md shadow-xs bg-card">
              <table className="min-w-full divide-y divide-border text-xs text-left" {...props} />
            </div>
          ),
          th: ({ node, ...props }) => (
            <th className="px-4 py-3 font-semibold border-b border-border bg-muted/60 text-foreground" {...props} />
          ),
          td: ({ node, ...props }) => (
            <td className="px-4 py-3 font-medium border-b border-border text-muted-foreground" {...props} />
          ),
          code({ node, className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || '');
            const language = match ? match[1] : '';

            // Render diagram Mermaid
            if (language === 'mermaid') {
              const chart = String(children).replace(/\n$/, '');
              return <MermaidBlock chart={chart} />;
            }

            const isInline = !match;
            return isInline ? (
              <code
                className="px-1.5 py-0.5 rounded font-mono text-[11px] bg-muted text-foreground dark:bg-slate-800"
                {...props}
              >
                {children}
              </code>
            ) : (
              <pre className="p-4 rounded-md font-mono text-xs overflow-x-auto shadow-inner my-4 relative border border-border bg-slate-950 text-slate-100">
                <code className={className} {...props}>
                  {children}
                </code>
              </pre>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
