import Link from "next/link";
import { getTrendingLemmas } from "@/lib/queries";

export default function TrendingPage() {
  const rows = getTrendingLemmas(24);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          트렌딩 · 실시간 인기 슬랭
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          정의 수와 투표 활동을 합산한 인기 순위입니다.
        </p>
      </div>
      <ol className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
        {rows.map((t, i) => (
          <li key={t.id}>
            <Link
              href={`/w/${encodeURIComponent(t.slug)}`}
              className="flex items-center justify-between px-4 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              <span className="flex items-center gap-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-800 dark:bg-violet-950 dark:text-violet-200">
                  {i + 1}
                </span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {t.title}
                </span>
              </span>
              <span className="text-xs text-zinc-400">{t.heat} heat</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
