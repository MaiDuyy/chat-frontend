'use client';

import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { Loader2 } from 'lucide-react';

interface MermaidBlockProps {
  chart: string;
}

mermaid.initialize({
  startOnLoad: false,
  theme: 'neutral',
  securityLevel: 'loose',
});

export function MermaidBlock({ chart }: MermaidBlockProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const renderChart = async () => {
      try {
        setLoading(true);
        setError(null);
        const id = `mermaid-${Math.random().toString(36).substring(2, 9)}`;
        const { svg } = await mermaid.render(id, chart);
        if (isMounted) {
          setSvg(svg);
          setLoading(false);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err?.message || 'Không thể render sơ đồ Mermaid');
          setLoading(false);
        }
      }
    };

    renderChart();
    return () => {
      isMounted = false;
    };
  }, [chart]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-6 bg-muted/40 rounded-lg border border-border text-xs text-muted-foreground gap-2 my-4">
        <Loader2 className="w-4 h-4 animate-spin text-primary" />
        <span>Đang vẽ sơ đồ...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-xs text-destructive my-4 font-mono overflow-x-auto">
        <p className="font-semibold mb-1">Lỗi cú pháp Mermaid:</p>
        <pre>{chart}</pre>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="my-4 overflow-x-auto p-4 bg-card rounded-lg border border-border flex justify-center shadow-xs"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
