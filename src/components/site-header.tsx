import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";
import { LogoutButton } from "./logout-button";
import { getSessionUser } from "@/lib/session";

export async function SiteHeader() {
  const user = getSessionUser();

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Korean Urban Dictionary
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          <Link href="/search" className="hover:text-zinc-900 dark:hover:text-zinc-100">
            검색
          </Link>
          <Link href="/trending" className="hover:text-zinc-900 dark:hover:text-zinc-100">
            트렌드
          </Link>
          <Link href="/category/sns" className="hover:text-zinc-900 dark:hover:text-zinc-100">
            카테고리
          </Link>
          <Link href="/discussion" className="hover:text-zinc-900 dark:hover:text-zinc-100">
            토론
          </Link>
          <Link href="/submit" className="hover:text-zinc-900 dark:hover:text-zinc-100">
            정의 제출
          </Link>
          {user?.role === "moderator" && (
            <Link href="/moderate" className="text-amber-700 hover:text-amber-900 dark:text-amber-400">
              검토
            </Link>
          )}
        </nav>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          {user ? (
            <div className="flex items-center gap-2 text-sm">
              <span className="hidden sm:inline text-zinc-500">
                {user.displayName}
                <span className="ml-1 text-xs text-violet-600 dark:text-violet-400">
                  Lv.{user.level} · {user.points}pt
                </span>
              </span>
              <LogoutButton />
            </div>
          ) : (
            <div className="flex gap-2 text-sm">
              <Link
                href="/login"
                className="rounded-lg bg-zinc-900 px-3 py-1.5 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
              >
                로그인
              </Link>
              <Link href="/register" className="rounded-lg px-3 py-1.5 text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800">
                가입
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
