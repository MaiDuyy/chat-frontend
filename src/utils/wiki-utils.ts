/**
 * Shared wiki slug normalization & WeKnora-style fuzzy slug resolution — used consistently
 * across WikiContent, WikiGraph, WikiIndexBrowser, and WikiBacklinks for accurate link resolution.
 */

export const WIKI_TYPE_PREFIXES = ['concept/', 'entity/', 'topic/', 'source/'] as const;

export function cleanRawWikiTarget(input: string): string {
  if (!input) return '';
  let cleaned = input.trim();
  // Strip trailing backslash left over from escaped Markdown table pipe [[slug\|label]]
  while (cleaned.endsWith('\\')) {
    cleaned = cleaned.slice(0, -1).trim();
  }
  const hashIdx = cleaned.indexOf('#');
  if (hashIdx >= 0) {
    cleaned = cleaned.slice(0, hashIdx).trim();
  }
  while (cleaned.startsWith('/')) {
    cleaned = cleaned.slice(1).trim();
  }
  return cleaned;
}

export function stripWikiTypePrefix(slugLower: string): string {
  for (const prefix of WIKI_TYPE_PREFIXES) {
    if (slugLower.startsWith(prefix)) {
      return slugLower.slice(prefix.length);
    }
  }
  return slugLower;
}

export function normalizeSlug(input: string): string {
  if (!input) return '';
  return cleanRawWikiTarget(input)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s/-]/gu, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function removeAccents(str: string): string {
  return str
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function toAsciiCompact(str: string): string {
  return removeAccents(str).replace(/[^a-z0-9]/g, '');
}

/**
 * Resolves a raw wikilink target strictly against live accessible pages (WeKnora `resolveDeadSlug`
 * cascade). Returns `null` when no live page in `allPages` matches — allowing callers such as
 * `WikiContent` to hide dead or permission-restricted links as plain text.
 */
export function resolveLiveWikiSlug(
  target: string,
  allPages?: { title: string; slug: string }[]
): string | null {
  const cleaned = cleanRawWikiTarget(target);
  if (!cleaned || !allPages || allPages.length === 0) {
    return null;
  }

  const norm = cleaned.toLowerCase();
  const titleToSlug = new Map<string, string>();
  const slugToSlug = new Map<string, string>();
  const bareSlugToSlug = new Map<string, string>();
  const normalizedMap = new Map<string, string>();
  const compactMap = new Map<string, string>();

  for (const p of allPages) {
    if (!p?.slug) continue;
    const ls = p.slug.toLowerCase();
    const bare = stripWikiTypePrefix(ls);
    if (!slugToSlug.has(ls)) slugToSlug.set(ls, p.slug);
    if (bare && !bareSlugToSlug.has(bare)) bareSlugToSlug.set(bare, p.slug);

    const lsNoAccents = removeAccents(ls);
    if (!normalizedMap.has(lsNoAccents)) normalizedMap.set(lsNoAccents, p.slug);
    const bareCompact = toAsciiCompact(bare);
    if (bareCompact.length >= 3 && !compactMap.has(bareCompact)) compactMap.set(bareCompact, p.slug);

    if (p.title) {
      const lt = p.title.toLowerCase();
      if (!titleToSlug.has(lt)) titleToSlug.set(lt, p.slug);
      const ltNoAccents = removeAccents(lt);
      if (!normalizedMap.has(ltNoAccents)) normalizedMap.set(ltNoAccents, p.slug);
      const titleCompact = toAsciiCompact(lt);
      if (titleCompact.length >= 3 && !compactMap.has(titleCompact)) compactMap.set(titleCompact, p.slug);
    }
  }

  // 1. Direct slug / title match
  if (slugToSlug.has(norm)) return slugToSlug.get(norm)!;
  if (titleToSlug.has(norm)) return titleToSlug.get(norm)!;

  // 2. Type-prefixed match across all prefixes (concept/, entity/, topic/, source/)
  const bareNorm = stripWikiTypePrefix(norm);
  for (const prefix of WIKI_TYPE_PREFIXES) {
    const prefixed = `${prefix}${bareNorm}`;
    if (slugToSlug.has(prefixed)) return slugToSlug.get(prefixed)!;
  }

  // 3. Slugified match (both bare and type-prefixed)
  const slugified = normalizeSlug(norm);
  if (slugified) {
    if (slugToSlug.has(slugified)) return slugToSlug.get(slugified)!;
    const bareSlugified = stripWikiTypePrefix(slugified);
    for (const prefix of WIKI_TYPE_PREFIXES) {
      const prefixed = `${prefix}${bareSlugified}`;
      if (slugToSlug.has(prefixed)) return slugToSlug.get(prefixed)!;
    }
    if (bareSlugToSlug.has(bareSlugified)) return bareSlugToSlug.get(bareSlugified)!;
  }

  // 4. Bare slug fallback across prefixes (e.g., entity/foo -> concept/foo)
  if (bareNorm && bareSlugToSlug.has(bareNorm)) {
    return bareSlugToSlug.get(bareNorm)!;
  }

  // 5. Accent-removed exact match
  const normNoAccents = removeAccents(norm);
  if (normalizedMap.has(normNoAccents)) return normalizedMap.get(normNoAccents)!;

  // 6. Accent-removed & punctuation/hyphen-stripped compact match
  const compact = toAsciiCompact(bareNorm || norm);
  if (compact.length >= 3 && compactMap.has(compact)) {
    return compactMap.get(compact)!;
  }

  // 7. English plural fallback
  for (const suffix of ['s', 'es']) {
    if (norm.endsWith(suffix) && norm.length > suffix.length + 2) {
      const singular = norm.slice(0, -suffix.length);
      if (slugToSlug.has(singular)) return slugToSlug.get(singular)!;
      if (titleToSlug.has(singular)) return titleToSlug.get(singular)!;
      const singularSlug = normalizeSlug(singular);
      if (slugToSlug.has(singularSlug)) return slugToSlug.get(singularSlug)!;
      if (bareSlugToSlug.has(singularSlug)) return bareSlugToSlug.get(singularSlug)!;
    }
  }

  return null;
}

export function resolveWikiSlug(
  target: string,
  allPages?: { title: string; slug: string }[]
): string {
  const cleaned = cleanRawWikiTarget(target);
  if (!cleaned) return '';

  const live = resolveLiveWikiSlug(cleaned, allPages);
  if (live) return live;

  return normalizeSlug(cleaned);
}

export function buildWikiHref(slug: string, workspaceId?: string): string {
  const base = `/wiki/${encodeURIComponent(slug)}`;
  if (workspaceId && workspaceId !== 'default-workspace' && workspaceId !== 'all') {
    return `${base}?workspaceId=${encodeURIComponent(workspaceId)}`;
  }
  return base;
}
