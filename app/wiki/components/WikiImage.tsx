"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Lock, ImageOff, Loader2 } from "lucide-react";
import { useFetchWikiImageRawQuery } from "@/src/redux/feature/mrpApi";

type Status = "ok" | "loading" | "denied" | "missing";

export function WikiImage({
  src,
  alt,
  status,
}: {
  src?: string;
  alt?: string;
  status: Status;
}) {
  const match = src?.match(/\/api\/wiki\/images\/raw\/([0-9a-fA-F-]{36})/i);
  const uuid = match ? match[1] : null;

  const {
    data: blobUrl,
    isLoading: isImageLoading,
    isFetching: isImageFetching,
    error: imageError,
  } = useFetchWikiImageRawQuery(uuid || "", {
    skip: !uuid || status !== "ok",
  });

  let effectiveStatus = status;
  if (uuid && status === "ok") {
    if (isImageLoading || (isImageFetching && !blobUrl)) {
      effectiveStatus = "loading";
    } else if (imageError) {
      const errStatus = imageError && typeof imageError === "object" && "status" in imageError
        ? (imageError as { status?: number | string }).status
        : undefined;
      if (errStatus === 401 || errStatus === 403 || errStatus === "401" || errStatus === "403") {
        effectiveStatus = "denied";
      } else {
        effectiveStatus = "missing";
      }
    } else if (!blobUrl) {
      effectiveStatus = "loading";
    }
  }

  const displaySrc = uuid ? blobUrl : src;

  if (effectiveStatus === "loading") {
    return (
      <span className="block my-3 rounded-lg border border-border bg-muted p-4 text-center text-xs font-mono font-bold text-muted-foreground flex items-center justify-center gap-2 shadow-sm">
        <Loader2 className="w-4 h-4 animate-spin text-primary" />
        Đang tải hình ảnh…
      </span>
    );
  }

  if (effectiveStatus === "denied") {
    return (
      <span className="block my-3 rounded-lg border border-dashed border-rose-500 bg-rose-500/5 p-4 text-center text-xs font-mono font-bold text-rose-600 flex flex-col items-center justify-center gap-1 shadow-sm">
        <Lock className="w-5 h-5 mb-1" />
        Hình ảnh bị giới hạn quyền truy cập
        {alt ? <span className="block mt-1 italic font-sans font-normal text-muted-foreground">{alt}</span> : null}
      </span>
    );
  }

  if (effectiveStatus === "missing" || !displaySrc) {
    return (
      <span className="block my-3 rounded-lg border border-dashed border-border bg-muted/10 p-4 text-center text-xs font-mono font-bold text-muted-foreground flex flex-col items-center justify-center gap-1 shadow-sm">
        <ImageOff className="w-5 h-5 mb-1" />
        Không tìm thấy hình ảnh
        {alt ? <span className="block mt-1 italic font-sans font-normal">{alt}</span> : null}
      </span>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="block my-3 group/wiki-img w-full text-left focus:outline-none"
          aria-label={alt || "Hình ảnh wiki"}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={displaySrc}
            alt={alt || ""}
            loading="lazy"
            className="rounded-lg border border-border max-w-full max-h-[480px] object-contain mx-auto bg-muted/20 shadow-md transition-colors duration-200"
          />
          {alt ? (
            <span className="block mt-2 text-xs text-muted-foreground italic text-center font-sans">
              {alt}
            </span>
          ) : null}
        </button>
      </DialogTrigger>
      <DialogContent
        className="max-w-[min(95vw,1400px)] p-3 bg-card border border-border rounded-lg shadow-lg"
      >
        <div className="flex flex-col items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={displaySrc}
            alt={alt || ""}
            className="max-h-[75vh] max-w-full object-contain rounded-lg border border-border"
          />
          <div className="flex w-full items-center justify-between gap-3 px-2 pb-1 text-xs font-mono">
            <span className="text-muted-foreground italic flex-1 truncate font-sans">
              {alt || ""}
            </span>
            <a
              href={displaySrc}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="px-3 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold transition-all duration-200 rounded-md shadow-sm active:scale-[0.98]"
            >
              Tải xuống hình ảnh gốc
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
