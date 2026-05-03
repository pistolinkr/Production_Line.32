import { cookies } from "next/headers";
import { getDb } from "./db";
import type { UserPublic } from "@/types/models";
import type { UserRole } from "@/types/models";

const COOKIE = "kud_session";

export function getSessionUser(): UserPublic | null {
  const raw = cookies().get(COOKIE)?.value;
  if (!raw) return null;
  const id = parseInt(raw, 10);
  if (Number.isNaN(id)) return null;
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, username, display_name, role, points FROM users WHERE id = ?`
    )
    .get(id) as
    | {
        id: number;
        username: string;
        display_name: string;
        role: UserRole;
        points: number;
      }
    | undefined;
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
    points: row.points,
    level: Math.min(99, Math.floor(row.points / 100) + 1),
  };
}

export function setSessionUserId(userId: number) {
  cookies().set(COOKIE, String(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function clearSession() {
  cookies().delete(COOKIE);
}
