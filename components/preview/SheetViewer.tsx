'use client';

import { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SheetViewerProps {
  data: ArrayBuffer | string;
  isCsv?: boolean;
}

export function SheetViewer({ data, isCsv = false }: SheetViewerProps) {
  const [sheets, setSheets] = useState<{ name: string; rows: any[][] }[]>([]);
  const [activeSheetIdx, setActiveSheetIdx] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      setLoading(true);
      setError(null);

      if (isCsv && typeof data === 'string') {
        const parsed = Papa.parse(data, { skipEmptyLines: true });
        setSheets([{ name: 'Sheet1', rows: parsed.data as any[][] }]);
      } else {
        const workbook = XLSX.read(data, { type: typeof data === 'string' ? 'string' : 'array' });
        const parsedSheets = workbook.SheetNames.map((name) => {
          const worksheet = workbook.Sheets[name];
          const rows = XLSX.utils.sheet_to_json<any[]>(worksheet, { header: 1 });
          return { name, rows };
        });
        setSheets(parsedSheets);
      }
      setActiveSheetIdx(0);
      setLoading(false);
    } catch (err: any) {
      setError(err?.message || 'Không thể đọc tệp bảng tính Excel/CSV');
      setLoading(false);
    }
  }, [data, isCsv]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-muted-foreground gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <span className="text-xs">Đang đọc dữ liệu bảng tính...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-destructive/10 border border-destructive/20 rounded-md text-xs text-destructive text-center">
        {error}
      </div>
    );
  }

  const currentSheet = sheets[activeSheetIdx];
  const rows = currentSheet?.rows || [];

  return (
    <div className="flex flex-col w-full h-full space-y-3">
      {/* Sheet Tabs */}
      {sheets.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-border">
          {sheets.map((s, idx) => (
            <Button
              key={s.name}
              variant={activeSheetIdx === idx ? 'default' : 'ghost'}
              size="xs"
              onClick={() => setActiveSheetIdx(idx)}
              className="text-xs font-medium"
            >
              {s.name}
            </Button>
          ))}
        </div>
      )}

      {/* Table Content */}
      <div className="w-full overflow-auto max-h-[70vh] border border-border rounded-lg bg-card shadow-xs">
        {rows.length === 0 ? (
          <div className="p-8 text-center text-xs text-muted-foreground">Bảng tính trống</div>
        ) : (
          <table className="min-w-full divide-y divide-border text-xs text-left">
            <thead className="bg-muted/70 sticky top-0 z-10 font-semibold text-foreground">
              <tr>
                <th className="w-10 px-3 py-2 text-center border-r border-border text-muted-foreground bg-muted font-mono text-[10px]">
                  #
                </th>
                {rows[0]?.map((cell: any, cellIdx: number) => (
                  <th key={cellIdx} className="px-4 py-2 border-r border-border truncate max-w-[200px]">
                    {cell != null ? String(cell) : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.slice(1).map((row: any[], rowIdx: number) => (
                <tr key={rowIdx} className="hover:bg-muted/30 transition-colors">
                  <td className="w-10 px-3 py-1.5 text-center border-r border-border text-muted-foreground/60 bg-muted/20 font-mono text-[10px]">
                    {rowIdx + 1}
                  </td>
                  {rows[0]?.map((_: any, cellIdx: number) => (
                    <td
                      key={cellIdx}
                      className={cn(
                        'px-4 py-1.5 border-r border-border truncate max-w-[250px] text-muted-foreground',
                        row[cellIdx] === undefined || row[cellIdx] === null ? 'italic opacity-40' : ''
                      )}
                    >
                      {row[cellIdx] !== undefined && row[cellIdx] !== null ? String(row[cellIdx]) : ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
