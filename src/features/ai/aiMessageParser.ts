export interface ParsedAIResponse {
    summary?: string;
    details?: string[];
    sources?: string[];
    toolsUsed?: string[];
    confidence?: string;
    confidenceScore?: number;
    suggestedFollowUps?: string[];
}

function unescapeJsonString(raw: string): string {
    return raw
        .replace(/\\n/g, '\n')
        .replace(/\\r/g, '')
        .replace(/\\t/g, '\t')
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, '\\');
}

export function parseAIResponse(content: string): ParsedAIResponse | null {
    try {
        const jsonStart = content.indexOf('{');
        if (jsonStart === -1) return null;
        const jsonEnd = content.lastIndexOf('}') + 1;
        if (jsonEnd <= jsonStart) return null;
        return JSON.parse(content.slice(jsonStart, jsonEnd)) as ParsedAIResponse;
    } catch {
        return null;
    }
}

export function extractStreamingJson(content: string): { summary?: string; details?: string[] } {
    let summary: string | undefined;
    const details: string[] = [];

    // Extract summary supporting escaped quotes \" and newlines \n
    const summaryMatch = content.match(/"summary"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    if (summaryMatch) {
        summary = unescapeJsonString(summaryMatch[1]);
    } else {
        const unclosedSummary = content.match(/"summary"\s*:\s*"((?:[^"\\]|\\.)*)$/);
        if (unclosedSummary) {
            summary = unescapeJsonString(unclosedSummary[1]);
        }
    }

    // Extract details items supporting escaped quotes
    const detailsSection = content.match(/"details"\s*:\s*\[([\s\S]*?)(\]|$)/);
    if (detailsSection) {
        const itemsText = detailsSection[1];
        const itemRegex = /"((?:[^"\\]|\\.)*)"/g;
        let m: RegExpExecArray | null;
        while ((m = itemRegex.exec(itemsText)) !== null) {
            details.push(unescapeJsonString(m[1]));
        }
        const unclosedItem = itemsText.match(/,\s*"((?:[^"\\]|\\.)*)$/) || itemsText.match(/^\s*"((?:[^"\\]|\\.)*)$/);
        if (unclosedItem) {
            const raw = unescapeJsonString(unclosedItem[1]);
            if (raw.trim().length > 0 && !details.includes(raw)) {
                details.push(raw);
            }
        }
    }

    return { summary, details };
}

/**
 * Converts `[[slug|display]]` and `[[slug]]` wiki-link syntax into markdown links
 * using `#wiki-ref:<slug>` so `RichMarkdownContent` renders them as styled badges
 * while still supporting full Markdown (bold, code blocks, lists, tables, images).
 * Skips fenced code blocks so literal code samples remain untouched.
 */
export function formatWikiLinksAsMarkdown(text: string): string {
    if (!text || !text.includes('[[')) return text;

    const segments = text.split(/(```[\s\S]*?```)/g);
    return segments
        .map((seg, idx) => {
            if (idx % 2 === 1) return seg;
            return seg.replace(/\[\[([^\]]+)\]\]/g, (_match, inner: string) => {
                const pipeIdx = inner.indexOf('|');
                const slug = (pipeIdx >= 0 ? inner.slice(0, pipeIdx) : inner).trim();
                const display = (pipeIdx >= 0 ? inner.slice(pipeIdx + 1) : inner).trim() || slug;
                return `[${display}](#wiki-ref:${encodeURIComponent(slug)})`;
            });
        })
        .join('');
}

export function formatSourceLabel(src: string): string {
    const match = src.trim().match(/^\[\[([^\]|]+)\|([^\]]+)\]\]$/);
    if (match) {
        return match[2].trim();
    }
    const bare = src.trim().match(/^\[\[([^\]]+)\]\]$/);
    if (bare) {
        return bare[1].trim();
    }
    return src;
}
