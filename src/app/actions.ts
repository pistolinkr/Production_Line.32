"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { slugifyLemma } from "@/lib/slug";
import {
  PLATFORMS,
  SPEECH_STYLES,
  GENERATIONS,
  CATEGORIES,
} from "@/lib/constants";
import { clearSession, getSessionUser, setSessionUserId } from "@/lib/session";

export type SubmitDefinitionResult =
  | { ok: true; slug: string; pendingReview: boolean }
  | { error: string };

function parseLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 20);
}

export async function loginAction(formData: FormData) {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!username || !password) {
    redirect("/login?e=missing");
  }
  const db = getDb();
  const row = db
    .prepare(`SELECT id, password_hash FROM users WHERE username = ? COLLATE NOCASE`)
    .get(username) as { id: number; password_hash: string } | undefined;
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    redirect("/login?e=auth");
  }
  setSessionUserId(row.id);
  redirect("/");
}

export async function logoutAction() {
  clearSession();
  redirect("/");
}

export async function registerAction(formData: FormData) {
  const username = String(formData.get("username") ?? "").trim().slice(0, 32);
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("displayName") ?? "").trim().slice(0, 40);
  if (!username || !password || !displayName) {
    redirect("/register?e=missing");
  }
  if (password.length < 6) {
    redirect("/register?e=short");
  }
  const db = getDb();
  try {
    const hash = bcrypt.hashSync(password, 10);
    const r = db
      .prepare(
        `INSERT INTO users (username, password_hash, display_name) VALUES (?, ?, ?)`
      )
      .run(username, hash, displayName);
    setSessionUserId(Number(r.lastInsertRowid));
  } catch {
    redirect("/register?e=taken");
  }
  redirect("/");
}

export async function submitDefinitionAction(formData: FormData) {
  const user = getSessionUser();
  if (!user) return { error: "로그인이 필요합니다." };

  const lemmaTitle = String(formData.get("lemmaTitle") ?? "").trim().slice(0, 80);
  const body = String(formData.get("body") ?? "").trim();
  const exampleLine = String(formData.get("example") ?? "").trim();
  const culturalContext = String(formData.get("culturalContext") ?? "").trim() || null;
  const imageUrlRaw = String(formData.get("imageUrl") ?? "").trim();

  const speechRaw = formData.getAll("speechStyles").map(String);
  const platformRaw = formData.getAll("platforms").map(String);
  const genRaw = formData.getAll("generations").map(String);
  const catRaw = formData.getAll("categories").map(String);

  const speechStyles = speechRaw.filter((s) =>
    (SPEECH_STYLES as readonly string[]).includes(s)
  );
  const platforms = platformRaw.filter((s) =>
    (PLATFORMS as readonly string[]).includes(s)
  );
  const generations = genRaw.filter((s) =>
    (GENERATIONS as readonly string[]).includes(s)
  );
  const categories = catRaw.filter((s) =>
    CATEGORIES.some((c) => c.slug === s)
  );

  if (!lemmaTitle || !body) {
    return { error: "표제어와 정의는 필수입니다." };
  }

  let imageUrl: string | null = null;
  if (imageUrlRaw) {
    try {
      const u = new URL(imageUrlRaw);
      if (u.protocol === "http:" || u.protocol === "https:") {
        imageUrl = u.toString().slice(0, 500);
      }
    } catch {
      /* ignore invalid URL */
    }
  }

  const slug = slugifyLemma(lemmaTitle);
  const db = getDb();

  let lemmaId: number;
  const existing = db
    .prepare(`SELECT id FROM lemmas WHERE slug = ?`)
    .get(slug) as { id: number } | undefined;
  if (existing) {
    lemmaId = existing.id;
  } else {
    const lr = db.prepare(`INSERT INTO lemmas (slug, title) VALUES (?, ?)`).run(
      slug,
      lemmaTitle
    );
    lemmaId = Number(lr.lastInsertRowid);
  }

  const autoPublish = user.role === "moderator";
  const status = autoPublish ? "published" : "pending";

  const dr = db
    .prepare(
      `INSERT INTO definitions (
        lemma_id, author_id, body, cultural_context, image_url,
        speech_styles, platforms, generations, categories, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      lemmaId,
      user.id,
      body,
      culturalContext,
      imageUrl,
      JSON.stringify(speechStyles),
      JSON.stringify(platforms),
      JSON.stringify(generations),
      JSON.stringify(categories),
      status
    );
  const defId = Number(dr.lastInsertRowid);

  const examples = parseLines(exampleLine);
  const exStmt = db.prepare(
    `INSERT INTO examples (definition_id, body, sort_order) VALUES (?, ?, ?)`
  );
  examples.forEach((line, i) => exStmt.run(defId, line, i));

  db.prepare(
    `INSERT INTO definition_history (definition_id, editor_id, action, detail) VALUES (?, ?, ?, ?)`
  ).run(defId, user.id, autoPublish ? "제출·즉시 공개" : "제출·검토 대기", null);

  const pts = autoPublish ? 15 : 5;
  db.prepare(`UPDATE users SET points = points + ? WHERE id = ?`).run(pts, user.id);

  revalidatePath("/");
  revalidatePath("/trending");
  revalidatePath(`/w/${encodeURIComponent(slug)}`);
  revalidatePath("/submit");
  revalidatePath("/moderate");

  return {
    ok: true,
    slug,
    pendingReview: !autoPublish,
  } satisfies SubmitDefinitionResult;
}

export async function voteAction(definitionId: number, value: 1 | -1) {
  const user = getSessionUser();
  if (!user) return { error: "로그인 후 투표할 수 있습니다." };

  const db = getDb();
  const def = db
    .prepare(`SELECT author_id, lemma_id FROM definitions WHERE id = ? AND status = 'published'`)
    .get(definitionId) as { author_id: number; lemma_id: number } | undefined;
  if (!def) return { error: "정의를 찾을 수 없습니다." };
  if (def.author_id === user.id) return { error: "본인 정의에는 투표할 수 없습니다." };

  const slugRow = db
    .prepare(`SELECT slug FROM lemmas WHERE id = ?`)
    .get(def.lemma_id) as { slug: string } | undefined;

  const existing = db
    .prepare(`SELECT value FROM votes WHERE user_id = ? AND definition_id = ?`)
    .get(user.id, definitionId) as { value: number } | undefined;

  if (existing && existing.value === value) {
    db.prepare(`DELETE FROM votes WHERE user_id = ? AND definition_id = ?`).run(
      user.id,
      definitionId
    );
  } else if (existing) {
    db.prepare(`UPDATE votes SET value = ? WHERE user_id = ? AND definition_id = ?`).run(
      value,
      user.id,
      definitionId
    );
  } else {
    db.prepare(`INSERT INTO votes (user_id, definition_id, value) VALUES (?, ?, ?)`).run(
      user.id,
      definitionId,
      value
    );
    if (value === 1) {
      db.prepare(`UPDATE users SET points = points + 2 WHERE id = ?`).run(def.author_id);
    }
  }

  if (slugRow) {
    revalidatePath(`/w/${encodeURIComponent(slugRow.slug)}`);
  }
  return { ok: true };
}

export async function postDiscussionAction(formData: FormData) {
  const user = getSessionUser();
  if (!user) redirect("/login");
  const lemmaSlug = String(formData.get("lemmaSlug") ?? "").trim();
  const definitionIdRaw = formData.get("definitionId");
  const body = String(formData.get("body") ?? "").trim();
  if (!lemmaSlug || !body) redirect("/discussion?e=missing");

  const db = getDb();
  const le = db
    .prepare(`SELECT id FROM lemmas WHERE slug = ?`)
    .get(lemmaSlug) as { id: number } | undefined;
  if (!le) redirect("/discussion?e=lemma");

  let definitionId: number | null = null;
  if (definitionIdRaw && String(definitionIdRaw) !== "") {
    const did = parseInt(String(definitionIdRaw), 10);
    if (!Number.isNaN(did)) {
      const ok = db
        .prepare(`SELECT id FROM definitions WHERE id = ? AND lemma_id = ?`)
        .get(did, le.id);
      if (ok) definitionId = did;
    }
  }

  db.prepare(
    `INSERT INTO discussions (lemma_id, definition_id, author_id, body) VALUES (?, ?, ?, ?)`
  ).run(le.id, definitionId, user.id, body);

  db.prepare(`UPDATE users SET points = points + 3 WHERE id = ?`).run(user.id);

  revalidatePath(`/w/${encodeURIComponent(lemmaSlug)}`);
  revalidatePath("/discussion");
  redirect(`/w/${encodeURIComponent(lemmaSlug)}#discussion`);
}

export async function reportAction(formData: FormData) {
  const user = getSessionUser();
  if (!user) redirect("/login");
  const targetType = String(formData.get("targetType") ?? "") as "definition" | "discussion";
  const targetId = parseInt(String(formData.get("targetId") ?? ""), 10);
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 500);
  if (!reason || (targetType !== "definition" && targetType !== "discussion")) {
    redirect("/");
  }
  const db = getDb();
  db.prepare(
    `INSERT INTO reports (target_type, target_id, reporter_id, reason) VALUES (?, ?, ?, ?)`
  ).run(targetType, targetId, user.id, reason);
  revalidatePath("/moderate");
}

export async function approveDefinitionAction(
  definitionId: number,
  formData: FormData
) {
  void formData;
  const user = getSessionUser();
  if (!user || user.role !== "moderator") redirect("/");
  const db = getDb();
  const row = db
    .prepare(
      `SELECT d.author_id, le.slug FROM definitions d JOIN lemmas le ON le.id = d.lemma_id WHERE d.id = ? AND d.status = 'pending'`
    )
    .get(definitionId) as { author_id: number; slug: string } | undefined;
  if (!row) redirect("/moderate?e=no_pending");

  db.prepare(`UPDATE definitions SET status = 'published', updated_at = datetime('now') WHERE id = ?`).run(
    definitionId
  );
  db.prepare(`UPDATE users SET points = points + 10 WHERE id = ?`).run(row.author_id);
  db.prepare(
    `INSERT INTO definition_history (definition_id, editor_id, action, detail) VALUES (?, ?, ?, ?)`
  ).run(definitionId, user.id, "검토 승인", null);

  revalidatePath(`/w/${encodeURIComponent(row.slug)}`);
  revalidatePath("/moderate");
}

export async function resolveReportAction(reportId: number, formData: FormData) {
  void formData;
  const user = getSessionUser();
  if (!user || user.role !== "moderator") redirect("/");
  const db = getDb();
  db.prepare(`UPDATE reports SET status = 'resolved' WHERE id = ?`).run(reportId);
  revalidatePath("/moderate");
}
