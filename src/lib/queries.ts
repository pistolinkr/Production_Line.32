import { getDb } from "./db";
import type { Definition, DiscussionPost, Lemma, TimelineEvent } from "@/types/models";
import { CATEGORIES } from "./constants";

function trustBadgeDisplay(points: number, role: string): string | null {
  if (role === "moderator") return "모더레이터";
  if (points >= 800) return "검증 기여자";
  if (points >= 300) return "신뢰 기여자";
  return null;
}

function parseJsonArray(s: string): string[] {
  try {
    const v = JSON.parse(s) as unknown;
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}

export function listCategories() {
  return CATEGORIES;
}

export function searchLemmas(q: string, limit = 30): Lemma[] {
  const db = getDb();
  const term = `%${q.trim()}%`;
  if (!q.trim()) {
    return db
      .prepare(
        `SELECT id, slug, title, created_at as createdAt FROM lemmas ORDER BY created_at DESC LIMIT ?`
      )
      .all(limit) as Lemma[];
  }
  return db
    .prepare(
      `SELECT id, slug, title, created_at as createdAt FROM lemmas 
       WHERE title LIKE ? OR slug LIKE ? ORDER BY title LIMIT ?`
    )
    .all(term, term, limit) as Lemma[];
}

export function getLemmaBySlug(slug: string): Lemma | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, slug, title, created_at as createdAt FROM lemmas WHERE slug = ?`
    )
    .get(slug) as Lemma | undefined;
  return row ?? null;
}

export type DefinitionRow = Definition & { myVote: 1 | -1 | 0 };

export function getDefinitionsForLemma(
  lemmaId: number,
  viewerId: number | null
): DefinitionRow[] {
  const db = getDb();
  const rows = db
    .prepare(
      `
    SELECT d.id, d.lemma_id as lemmaId, d.body, d.cultural_context as culturalContext,
           d.image_url as imageUrl, d.speech_styles as speechStylesRaw,
           d.platforms as platformsRaw, d.generations as generationsRaw,
           d.categories as categoriesRaw, d.status, d.created_at as createdAt,
           u.id as authorId, u.display_name as authorDisplayName, u.username as authorUsername,
           u.points as authorPoints, u.role as authorRole,
           (SELECT COUNT(*) FROM votes v WHERE v.definition_id = d.id AND v.value = 1) as upvotes,
           (SELECT COUNT(*) FROM votes v WHERE v.definition_id = d.id AND v.value = -1) as downvotes
    FROM definitions d
    JOIN users u ON u.id = d.author_id
    WHERE d.lemma_id = ? AND d.status = 'published'
    ORDER BY (
      (SELECT COUNT(*) FROM votes v WHERE v.definition_id = d.id AND v.value = 1)
      - (SELECT COUNT(*) FROM votes v WHERE v.definition_id = d.id AND v.value = -1)
    ) DESC, d.created_at DESC
  `
    )
    .all(lemmaId) as Array<
    Record<string, unknown> & {
      id: number;
      speechStylesRaw: string;
      platformsRaw: string;
      generationsRaw: string;
      categoriesRaw: string;
    }
  >;

  const voteStmt = viewerId
    ? db.prepare(
        `SELECT value FROM votes WHERE user_id = ? AND definition_id = ?`
      )
    : null;

  const exStmt = db.prepare(
    `SELECT body FROM examples WHERE definition_id = ? ORDER BY sort_order, id`
  );

  return rows.map((r) => {
    const up = Number(r.upvotes);
    const down = Number(r.downvotes);
    const defId = r.id as number;
    const examples = (exStmt.all(defId) as { body: string }[]).map((e) => e.body);
    let myVote: 1 | -1 | 0 = 0;
    if (voteStmt && viewerId) {
      const vr = voteStmt.get(viewerId, defId) as { value: number } | undefined;
      if (vr) myVote = vr.value as 1 | -1;
    }
    return {
      id: defId,
      lemmaId: r.lemmaId as number,
      body: r.body as string,
      culturalContext: (r.culturalContext as string | null) ?? null,
      speechStyles: parseJsonArray(r.speechStylesRaw),
      platforms: parseJsonArray(r.platformsRaw),
      generations: parseJsonArray(r.generationsRaw),
      categories: parseJsonArray(r.categoriesRaw),
      imageUrl: (r.imageUrl as string | null) ?? null,
      status: r.status as "pending" | "published",
      authorId: r.authorId as number,
      authorDisplayName: r.authorDisplayName as string,
      authorUsername: r.authorUsername as string,
      trustBadge: trustBadgeDisplay(
        r.authorPoints as number,
        r.authorRole as string
      ),
      upvotes: up,
      downvotes: down,
      score: up - down,
      createdAt: r.createdAt as string,
      examples,
      myVote,
    };
  });
}

export function getRelatedWords(lemmaId: number) {
  const db = getDb();
  return db
    .prepare(
      `SELECT related_slug as slug, related_title as title FROM related_words WHERE lemma_id = ?`
    )
    .all(lemmaId) as { slug: string; title: string }[];
}

export function getTimeline(lemmaId: number): TimelineEvent[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT id, label, body, occurred_at as occurredAt FROM meme_timeline WHERE lemma_id = ? ORDER BY occurred_at`
    )
    .all(lemmaId) as TimelineEvent[];
}

export function getWordOfDay(): { lemma: Lemma } | null {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);
  const row = db
    .prepare(
      `SELECT l.id, l.slug, l.title, l.created_at as createdAt
       FROM word_of_day w JOIN lemmas l ON l.id = w.lemma_id WHERE w.day = ?`
    )
    .get(today) as Lemma | undefined;
  if (row) return { lemma: row };
  const fallback = db
    .prepare(
      `SELECT id, slug, title, created_at as createdAt FROM lemmas ORDER BY RANDOM() LIMIT 1`
    )
    .get() as Lemma | undefined;
  if (!fallback) return null;
  return { lemma: fallback };
}

export function getTrendingLemmas(limit = 12): Array<Lemma & { heat: number }> {
  const db = getDb();
  return db
    .prepare(
      `
    SELECT l.id, l.slug, l.title, l.created_at as createdAt,
           (
             (SELECT COUNT(*) FROM definitions d WHERE d.lemma_id = l.id AND d.status = 'published') * 3
             + (SELECT COUNT(*) FROM votes v JOIN definitions d2 ON d2.id = v.definition_id WHERE d2.lemma_id = l.id)
           ) as heat
    FROM lemmas l
    ORDER BY heat DESC, l.created_at DESC
    LIMIT ?
  `
    )
    .all(limit) as Array<Lemma & { heat: number }>;
}

export function listDiscussionsForLemma(lemmaId: number, limit = 50): DiscussionPost[] {
  const db = getDb();
  return db
    .prepare(
      `
    SELECT d.id, d.lemma_id as lemmaId, le.slug as lemmaSlug, le.title as lemmaTitle,
           d.definition_id as definitionId, d.parent_id as parentId, d.body,
           u.display_name as authorDisplayName, d.created_at as createdAt
    FROM discussions d
    JOIN lemmas le ON le.id = d.lemma_id
    JOIN users u ON u.id = d.author_id
    WHERE d.lemma_id = ?
    ORDER BY d.created_at DESC
    LIMIT ?
  `
    )
    .all(lemmaId, limit) as DiscussionPost[];
}

export function listDiscussions(limit = 40): DiscussionPost[] {
  const db = getDb();
  return db
    .prepare(
      `
    SELECT d.id, d.lemma_id as lemmaId, le.slug as lemmaSlug, le.title as lemmaTitle,
           d.definition_id as definitionId, d.parent_id as parentId, d.body,
           u.display_name as authorDisplayName, d.created_at as createdAt
    FROM discussions d
    JOIN lemmas le ON le.id = d.lemma_id
    JOIN users u ON u.id = d.author_id
    ORDER BY d.created_at DESC
    LIMIT ?
  `
    )
    .all(limit) as DiscussionPost[];
}

export function listPendingDefinitions() {
  const db = getDb();
  return db
    .prepare(
      `
    SELECT d.id, d.body, le.slug as lemmaSlug, le.title as lemmaTitle, u.display_name as authorDisplayName,
           d.created_at as createdAt
    FROM definitions d
    JOIN lemmas le ON le.id = d.lemma_id
    JOIN users u ON u.id = d.author_id
    WHERE d.status = 'pending'
    ORDER BY d.created_at ASC
  `
    )
    .all() as Array<{
    id: number;
    body: string;
    lemmaSlug: string;
    lemmaTitle: string;
    authorDisplayName: string;
    createdAt: string;
  }>;
}

export function listReportsPending() {
  const db = getDb();
  return db
    .prepare(
      `SELECT id, target_type as targetType, target_id as targetId, reason, created_at as createdAt FROM reports WHERE status = 'pending' ORDER BY created_at ASC`
    )
    .all() as Array<{
    id: number;
    targetType: string;
    targetId: number;
    reason: string;
    createdAt: string;
  }>;
}

export function getDefinitionHistory(definitionId: number) {
  const db = getDb();
  return db
    .prepare(
      `
    SELECT h.id, h.action, h.detail, h.created_at as createdAt, u.display_name as editorName
    FROM definition_history h
    JOIN users u ON u.id = h.editor_id
    WHERE h.definition_id = ?
    ORDER BY h.created_at DESC
  `
    )
    .all(definitionId) as Array<{
    id: number;
    action: string;
    detail: string | null;
    createdAt: string;
    editorName: string;
  }>;
}

export function countLemmasByCategory(slug: string): number {
  const db = getDb();
  const needle = `%"${slug}"%`;
  const row = db
    .prepare(
      `SELECT COUNT(DISTINCT lemma_id) as c FROM definitions WHERE status = 'published' AND categories LIKE ?`
    )
    .get(needle) as { c: number };
  return row.c;
}

export function listLemmasByCategory(categorySlug: string, limit = 50): Lemma[] {
  const db = getDb();
  const needle = `%"${categorySlug}"%`;
  return db
    .prepare(
      `
    SELECT DISTINCT l.id, l.slug, l.title, l.created_at as createdAt
    FROM lemmas l
    JOIN definitions d ON d.lemma_id = l.id AND d.status = 'published'
    WHERE d.categories LIKE ?
    ORDER BY l.title
    LIMIT ?
  `
    )
    .all(needle, limit) as Lemma[];
}
