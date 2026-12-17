"use client";

import React from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AlertTriangle, Check, Copy, ExternalLink, Hash, Info, Lightbulb, List } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { WikiImage } from "./WikiImage";
import { useImageResolver } from "@/src/hooks/useImageResolver";
import { cleanRawWikiTarget, resolveLiveWikiSlug, resolveWikiSlug, stripWikiTypePrefix } from "@/src/utils/wiki-utils";

const IMAGE_REF_RE = /image:\/\/([0-9a-fA-F-]{36})/g;
const LEAKED_SOURCE_CONTEXT_RE = /\s*\[Source Context:\s*[^\]]*\]/g;
const WIKILINK_RE = /\[\[([^\]|]+?)(?:\\?\|([^\]]+))?\]\]/g;
const CODE_SPLIT_RE = /(```[\s\S]*?```|`[^`\n]+`)/g;

function wikiUrlTransform(url: string): string {
  if (url.startsWith("image://")) return url;
  if (/^(https?:|mailto:|tel:|#|\/|\.\/|\.\.\/)/i.test(url)) return url;
  return "";
}

function isSameWikiPage(resolvedSlug: string, currentSlug?: string): boolean {
  if (!currentSlug) return false;
  const a = resolvedSlug.trim().toLowerCase();
  const b = currentSlug.trim().toLowerCase();
  return a === b || stripWikiTypePrefix(a) === stripWikiTypePrefix(b);
}

export function preprocessWikilinks(
  md: string,
  allPages?: { title: string; slug: string }[],
  currentSlug?: string
): string {
  if (!md) return "";
  const hasPageIndex = Boolean(allPages && allPages.length > 0);

  return md
    .split(CODE_SPLIT_RE)
    .map((segment, idx) => {
      // Preserve fenced code blocks and inline code untouched
      if (idx % 2 === 1) return segment;

      const withoutLeakedContext = segment.replace(LEAKED_SOURCE_CONTEXT_RE, "");
      return withoutLeakedContext.replace(WIKILINK_RE, (_match, rawTarget: string, rawLabel?: string) => {
        const cleanedTarget = cleanRawWikiTarget(rawTarget);
        const displayLabel = (rawLabel ?? "").trim() || cleanedTarget;
        if (!cleanedTarget) return displayLabel;

        if (hasPageIndex) {
          // Strict RBAC + WeKnora dead-link hiding: if target is not in accessible allPages
          // (restricted page or dead link) or points to the current page itself, render as plain text.
          const liveSlug = resolveLiveWikiSlug(cleanedTarget, allPages);
          if (!liveSlug || isSameWikiPage(liveSlug, currentSlug)) {
            return displayLabel;
          }
          return `[${displayLabel}](/wiki/${liveSlug})`;
        }

        const fallbackSlug = resolveWikiSlug(cleanedTarget, allPages);
        if (!fallbackSlug || isSameWikiPage(fallbackSlug, currentSlug)) {
          return displayLabel;
        }
        return `[${displayLabel}](/wiki/${fallbackSlug})`;
      });
    })
    .join("");
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="absolute top-2 right-2 opacity-0 group-hover/code:opacity-100 transition-opacity p-1.5 rounded-md bg-muted/80 hover:bg-muted text-muted-foreground hover:text-foreground border border-border"
      title="Sao chép mã"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

function extractHeadings(md: string): { id: string; text: string; level: number }[] {
  const headings: { id: string; text: string; level: number }[] = [];
  const lines = md.split("\n");
  for (const line of lines) {
    const match = line.match(/^(#{2,4})\s+(.+)$/);
    if (match) {
      const level = match[1].length;
      const text = match[2].trim();
      const id = text
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-");
      headings.push({ id, text, level });
    }
  }
  return headings;
}

export function WikiContent({
  markdown,
  onWikiLinkClick,
  linkSuffix = "",
  allPages,
  currentSlug,
}: {
  markdown: string;
  onWikiLinkClick?: (slug: string) => void;
  linkSuffix?: string;
  allPages?: { title: string; slug: string }[];
  currentSlug?: string;
}) {
  const processed = React.useMemo(
    () => preprocessWikilinks(markdown, allPages, currentSlug),
    [markdown, allPages, currentSlug]
  );
  const headings = React.useMemo(() => extractHeadings(markdown), [markdown]);
  const [activeHeading, setActiveHeading] = React.useState<string | null>(null);

  const imageIds = React.useMemo(() => {
    const out = new Set<string>();
    for (const m of processed.matchAll(IMAGE_REF_RE)) out.add(m[1].toLowerCase());
    return Array.from(out);
  }, [processed]);
  const imageResolver = useImageResolver(imageIds);

  // Intersection observer for active heading tracking
  React.useEffect(() => {
    if (headings.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHeading(entry.target.id);
          }
        }
      },
      { rootMargin: "-80px 0px -60% 0px", threshold: 0.5 }
    );
    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [headings]);

  return (
    <div className="relative flex flex-col gap-6">
      {/* Table of Contents — only show when enough headings */}
      {headings.length >= 3 && (
        <div className="rounded-lg border border-border bg-card p-2.5 shadow-sm">
          <p className="text-xs font-mono font-extrabold text-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5 border-b pb-1.5">
            <List className="w-4 h-4 text-primary" />
            Mục lục tài liệu
          </p>
          <nav className="flex flex-col gap-1">
            {headings.map((h) => (
              <a
                key={h.id}
                href={`#${h.id}`}
                className={`text-xs py-1 hover:underline transition-colors ${
                  activeHeading === h.id
                    ? "text-primary font-bold"
                    : "text-muted-foreground"
                }`}
                style={{ paddingLeft: (h.level - 2) * 16 }}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(h.id)?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                {h.text}
              </a>
            ))}
          </nav>
        </div>
      )}

      <div className="prose prose-slate dark:prose-invert max-w-none text-foreground/90">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          urlTransform={wikiUrlTransform}
          components={{
            h1: ({ children }) => (
              <h1 className="text-2xl font-bold tracking-tight text-foreground mt-6 mb-4 flex items-center gap-2 border-b pb-2">
                <Hash className="w-5 h-5 text-primary/50" />
                {children}
              </h1>
            ),
            h2: ({ children }) => {
              const text = typeof children === "string" ? children : "";
              const id = String(text)
                .toLowerCase()
                .replace(/[^\w\s-]/g, "")
                .replace(/\s+/g, "-");
              return (
                <h2
                  id={id}
                  className="text-xl font-semibold text-foreground mt-8 mb-3 flex items-center gap-2 border-b pb-1 scroll-mt-20"
                >
                  <Hash className="w-4 h-4 text-primary/40" />
                  {children}
                </h2>
              );
            },
            h3: ({ children }) => {
              const text = typeof children === "string" ? children : "";
              const id = String(text)
                .toLowerCase()
                .replace(/[^\w\s-]/g, "")
                .replace(/\s+/g, "-");
              return (
                <h3
                  id={id}
                  className="text-lg font-medium text-foreground mt-6 mb-2 scroll-mt-20"
                >
                  {children}
                </h3>
              );
            },
            h4: ({ children }) => {
              const text = typeof children === "string" ? children : "";
              const id = String(text)
                .toLowerCase()
                .replace(/[^\w\s-]/g, "")
                .replace(/\s+/g, "-");
              return (
                <h4
                  id={id}
                  className="text-base font-medium text-foreground mt-4 mb-1 scroll-mt-20"
                >
                  {children}
                </h4>
              );
            },
            p: ({ children }) => (
              <p className="text-sm leading-7 text-foreground/80 mb-4 whitespace-pre-wrap">{children}</p>
            ),
            a: ({ href, children }) => {
              if (href?.startsWith("/wiki/")) {
                const slug = href.slice("/wiki/".length);
                if (onWikiLinkClick) {
                  return (
                    <button
                      onClick={() => onWikiLinkClick(slug)}
                      className="text-primary font-medium hover:underline transition-all"
                    >
                      {children}
                    </button>
                  );
                }
                return (
                  <Link
                    href={`${href}${linkSuffix}`}
                    className="text-primary font-medium hover:underline transition-all"
                  >
                    {children}
                  </Link>
                );
              }
              return (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary font-medium inline-flex items-center gap-0.5 hover:underline"
                >
                  {children}
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
              );
            },
            code: ({ children, className }) => {
              const isBlock = className?.startsWith("language-");
              if (isBlock) {
                return (
                  <code className="block text-xs font-mono text-foreground/90 leading-6 p-1">
                    {children}
                  </code>
                );
              }
              return (
                <code className="bg-muted px-1.5 py-0.5 rounded font-mono text-xs text-primary font-medium">
                  {children}
                </code>
              );
            },
            pre: ({ children }) => {
              const codeText = React.Children.toArray(children)
                .map((child) => {
                  if (React.isValidElement(child)) {
                    return (child.props as { children?: string }).children ?? "";
                  }
                  return String(child);
                })
                .join("");
              return (
                <div className="relative group/code my-4">
                  <pre className="bg-muted/50 border rounded-lg p-4 overflow-x-auto text-xs font-mono">
                    {children}
                  </pre>
                  <CopyButton text={codeText} />
                </div>
              );
            },
            blockquote: ({ children }) => {
              const extractFirstText = (node: React.ReactNode): string => {
                if (typeof node === "string") return node;
                if (Array.isArray(node)) {
                  for (const item of node) {
                    const text = extractFirstText(item);
                    if (text) return text;
                  }
                }
                if (React.isValidElement(node)) {
                  return extractFirstText((node.props as { children?: React.ReactNode }).children);
                }
                return "";
              };

              const stripCalloutTag = (node: React.ReactNode): React.ReactNode => {
                if (typeof node === "string") {
                  return node.replace(/^\[!(warning|caution|danger|tip|note|info)\]\s*/i, "");
                }
                if (Array.isArray(node)) {
                  let stripped = false;
                  return node.map((child) => {
                    if (stripped) return child;
                    const next = stripCalloutTag(child);
                    if (next !== child) stripped = true;
                    return next;
                  });
                }
                if (React.isValidElement(node)) {
                  const props = node.props as { children?: React.ReactNode };
                  if (props.children !== undefined) {
                    const nextChildren = stripCalloutTag(props.children);
                    if (nextChildren !== props.children) {
                      return React.cloneElement(node as React.ReactElement<{ children?: React.ReactNode }>, {
                        children: nextChildren,
                      });
                    }
                  }
                }
                return node;
              };

              const firstText = extractFirstText(children).trim();
              const calloutMatch = firstText.match(/^\[!(warning|caution|danger|tip|note|info)\]/i);
              const calloutType = calloutMatch ? calloutMatch[1].toLowerCase() : null;
              const cleanedChildren = calloutType ? stripCalloutTag(children) : children;

              if (calloutType === "warning" || calloutType === "caution" || calloutType === "danger") {
                return (
                  <blockquote className="border-l-4 border-amber-500 pl-4 my-4 not-italic text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/30 py-3 pr-3 rounded-r-md flex gap-2.5 items-start">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1 [&>p]:text-amber-900 dark:[&>p]:text-amber-200 [&>p]:mb-1.5 [&>p:last-child]:mb-0">
                      {cleanedChildren}
                    </div>
                  </blockquote>
                );
              }
              if (calloutType === "tip") {
                return (
                  <blockquote className="border-l-4 border-emerald-500 pl-4 my-4 not-italic text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 py-3 pr-3 rounded-r-md flex gap-2.5 items-start">
                    <Lightbulb className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1 [&>p:last-child]:mb-0">{cleanedChildren}</div>
                  </blockquote>
                );
              }
              return (
                <blockquote className="border-l-4 border-primary pl-4 my-4 italic text-muted-foreground bg-muted/20 py-2 pr-2 rounded-r flex gap-2 items-start">
                  <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1 [&>p:last-child]:mb-0">{cleanedChildren}</div>
                </blockquote>
              );
            },
            ul: ({ children }) => (
              <ul className="list-disc list-outside pl-5 mb-4 space-y-1.5 text-sm text-foreground/80">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol className="list-decimal list-outside pl-5 mb-4 space-y-1.5 text-sm text-foreground/80">
                {children}
              </ol>
            ),
            li: ({ children }) => <li className="leading-7">{children}</li>,
            hr: () => <hr className="border-border my-6" />,
            strong: ({ children }) => (
              <strong className="font-semibold text-foreground">{children}</strong>
            ),
            em: ({ children }) => <em className="italic">{children}</em>,
            img: ({ src, alt }) => {
              const srcStr = typeof src === "string" ? src : "";
              const altStr = typeof alt === "string" ? alt : "";
              if (!srcStr.startsWith("image://")) {
                // External / regular image — render as-is.
                // eslint-disable-next-line @next/next/no-img-element
                return (
                  <img
                    src={srcStr}
                    alt={altStr}
                    loading="lazy"
                    className="rounded-lg border border-border max-w-full my-4 mx-auto"
                  />
                );
              }
              const uuid = srcStr.slice("image://".length).toLowerCase();
              const url = imageResolver.resolved[uuid];
              if (url) return <WikiImage src={url} alt={altStr} status="ok" />;
              if (imageResolver.denied.has(uuid))
                return <WikiImage alt={altStr} status="denied" />;
              if (imageResolver.loading)
                return <WikiImage alt={altStr} status="loading" />;
              return <WikiImage alt={altStr} status="missing" />;
            },
            table: ({ children }) => (
              <div className="my-4 rounded-lg border border-border overflow-hidden shadow-sm bg-card">
                <Table>{children}</Table>
              </div>
            ),
            thead: ({ children }) => <TableHeader>{children}</TableHeader>,
            tbody: ({ children }) => <TableBody>{children}</TableBody>,
            tr: ({ children }) => <TableRow>{children}</TableRow>,
            th: ({ children }) => (
              <TableHead className="text-xs uppercase font-semibold text-foreground bg-muted">{children}</TableHead>
            ),
            td: ({ children }) => <TableCell className="text-sm">{children}</TableCell>,
          }}
        >
          {processed}
        </ReactMarkdown>
      </div>
    </div>
  );
}
