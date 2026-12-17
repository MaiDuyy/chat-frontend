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
import { useImageResolver } from '@/src/hooks/useImageResolver';
import { WikiImage } from '@/app/wiki/components/WikiImage';

const IMAGE_REF_RE = /image:\/\/([0-9a-fA-F-]{36})/g;

function richMarkdownUrlTransform(url: string): string {
  if (url.startsWith('image://')) return url;
  if (/^(https?:|mailto:|tel:|#|\/|\.\/|\.\.\/)/i.test(url)) return url;
  return '';
}

const MermaidBlock = dynamic(
  () => import('./MermaidBlock').then((m) => m.MermaidBlock),
  { ssr: false }
);

export interface RichMarkdownContentProps {
  content: string;
  className?: string;
  isInverted?: boolean;
  compact?: boolean;
}

export function getRichMarkdownStyles(isInverted: boolean, compact = false) {
  return {
    container: isInverted
      ? 'prose-invert text-primary-foreground font-medium text-left'
      : 'prose-slate text-foreground dark:prose-invert dark:text-foreground text-left',
    h1: isInverted
      ? 'text-primary-foreground border-primary-foreground/20'
      : 'text-foreground border-border',
    heading: isInverted ? 'text-primary-foreground' : 'text-foreground',
    paragraph: isInverted
      ? 'mb-2 last:mb-0 leading-relaxed text-primary-foreground'
      : compact
        ? 'mb-1.5 last:mb-0 leading-relaxed text-foreground'
        : 'mb-4 last:mb-0 leading-relaxed text-foreground',
    list: isInverted
      ? 'space-y-1 mb-2 last:mb-0 text-primary-foreground'
      : compact
        ? 'space-y-1 mb-1.5 last:mb-0 text-foreground/90'
        : 'space-y-1 mb-4 last:mb-0 text-foreground/90',
    strong: isInverted
      ? 'font-semibold text-primary-foreground'
      : 'font-semibold text-foreground',
    blockquote: isInverted
      ? 'border-primary-foreground/40 text-primary-foreground/95 bg-primary-foreground/10'
      : 'border-primary/45 text-foreground/85 bg-muted/50 dark:border-primary/40 dark:bg-slate-900/40',
    inlineCode: isInverted
      ? 'px-1.5 py-0.5 rounded font-mono text-[11px] bg-primary-foreground/15 text-primary-foreground'
      : 'px-1.5 py-0.5 rounded font-mono text-[11px] bg-muted text-foreground dark:bg-slate-800',
  };
}

export function RichMarkdownContent({
  content,
  className,
  isInverted = false,
  compact = false,
}: RichMarkdownContentProps) {
  const styles = getRichMarkdownStyles(isInverted, compact);

  const imageIds = React.useMemo(() => {
    if (!content || !content.includes('image://')) return [];
    const out = new Set<string>();
    for (const m of content.matchAll(IMAGE_REF_RE)) out.add(m[1].toLowerCase());
    return Array.from(out);
  }, [content]);
  const imageResolver = useImageResolver(imageIds);

  return (
    <div
      className={cn(
        'prose max-w-none text-sm leading-relaxed',
        styles.container,
        className
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex, rehypeHighlight]}
        urlTransform={richMarkdownUrlTransform}
        components={{
          h1: ({ node: _node, ...props }) => (
            <h1
              className={cn(
                'text-xl font-extrabold mt-6 mb-3 border-b pb-2',
                styles.h1
              )}
              {...props}
            />
          ),
          h2: ({ node: _node, ...props }) => (
            <h2
              className={cn('text-lg font-bold mt-5 mb-2.5', styles.heading)}
              {...props}
            />
          ),
          h3: ({ node: _node, ...props }) => (
            <h3
              className={cn('text-base font-bold mt-4 mb-2', styles.heading)}
              {...props}
            />
          ),
          p: ({ node: _node, ...props }) => (
            <p className={styles.paragraph} {...props} />
          ),
          strong: ({ node: _node, ...props }) => (
            <strong className={styles.strong} {...props} />
          ),
          ul: ({ node: _node, ...props }) => (
            <ul className={cn('list-disc pl-5', styles.list)} {...props} />
          ),
          ol: ({ node: _node, ...props }) => (
            <ol className={cn('list-decimal pl-5', styles.list)} {...props} />
          ),
          li: ({ node: _node, ...props }) => <li className="pl-1" {...props} />,
          blockquote: ({ node: _node, ...props }) => (
            <blockquote
              className={cn(
                'border-l-4 pl-4 italic my-4 py-2 pr-2 rounded-r-[4px]',
                styles.blockquote
              )}
              {...props}
            />
          ),
          table: ({ node: _node, ...props }) => (
            <div className="not-prose overflow-x-auto my-6 border rounded-md shadow-xs bg-card">
              <table className="min-w-full divide-y divide-border text-xs text-left" {...props} />
            </div>
          ),
          th: ({ node: _node, ...props }) => (
            <th className="px-4 py-3 font-semibold border-b border-border bg-muted/60 text-foreground" {...props} />
          ),
          td: ({ node: _node, ...props }) => (
            <td className="px-4 py-3 font-medium border-b border-border text-foreground/90" {...props} />
          ),
          a: ({ node: _node, href, children, ...props }) => {
            if (href?.startsWith('#wiki-ref:')) {
              return (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[11px] font-medium not-prose align-baseline">
                  {children}
                </span>
              );
            }
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline underline-offset-2 hover:opacity-80"
                {...props}
              >
                {children}
              </a>
            );
          },
          img: ({ node: _node, src, alt }) => {
            const srcStr = typeof src === 'string' ? src : '';
            const altStr = typeof alt === 'string' ? alt : '';
            if (!srcStr.startsWith('image://')) {
              return (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={srcStr}
                  alt={altStr}
                  loading="lazy"
                  className="rounded-lg border border-border max-w-full my-3 mx-auto"
                />
              );
            }
            const uuid = srcStr.slice('image://'.length).toLowerCase();
            const url = imageResolver.resolved[uuid];
            if (url) return <WikiImage src={url} alt={altStr} status="ok" />;
            if (imageResolver.denied.has(uuid)) return <WikiImage alt={altStr} status="denied" />;
            if (imageResolver.loading) return <WikiImage alt={altStr} status="loading" />;
            return <WikiImage alt={altStr} status="missing" />;
          },
          code({ node: _node, className, children, ...props }) {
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
                className={styles.inlineCode}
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
