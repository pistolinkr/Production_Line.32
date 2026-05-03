import Link from "next/link";
import {
  getTrendingLemmas,
  getWordOfDay,
  searchLemmas,
} from "@/lib/queries";

export default function HomePage() {
  const wod = getWordOfDay();
  const trending = getTrendingLemmas(10);
  const recent = searchLemmas("", 8);

  return (
    <div className="space-y-12">
      <section className="rounded-3xl border border-zinc-200 bg-gradient-to-br from-violet-50 to-fuchsia-50 p-8 dark:border-zinc-800 dark:from-violet-950/40 dark:to-fuchsia-950/30">
        <p className="text-sm font-medium text-violet-700 dark:text-violet-300">
          요즘 유행하는 표현 · 이 단어 뭐야?
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          한국형 슬랭·밈 사전에 오신 걸 환영합니다
        </h1>
        <p className="mt-3 max-w-2xl text-zinc-600 dark:text-zinc-400">
          표제어마다 여러 정의가 올라오고, 추천으로 순위가 정렬됩니다. 문화 맥락과
          예문으로 빠르게 이해하고, 토론으로 의미를 다듬어 보세요.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/search"
            className="rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            단어 검색하기
          </Link>
          <Link
            href="/submit"
            className="rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            정의 제출하기
          </Link>
        </div>
      </section>

      <section className="grid gap-8 md:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            오늘의 단어
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            매일 하나의 표제어를 소개합니다 (Merriam-Webster Word of the Day형).
          </p>
          {wod ? (
            <Link
              href={`/w/${encodeURIComponent(wod.lemma.slug)}`}
              className="mt-4 block text-2xl font-bold text-violet-700 hover:underline dark:text-violet-400"
            >
              {wod.lemma.title}
            </Link>
          ) : (
            <p className="mt-4 text-zinc-500">아직 등록된 단어가 없습니다.</p>
          )}
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            실시간 인기 슬랭
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            정의 수·투표 활동을 반영한 인기 순위입니다.
          </p>
          <ol className="mt-4 space-y-2">
            {trending.map((t, i) => (
              <li key={t.id}>
                <Link
                  href={`/w/${encodeURIComponent(t.slug)}`}
                  className="flex items-center justify-between rounded-lg px-2 py-1 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                >
                  <span>
                    <span className="mr-2 text-zinc-400">{i + 1}.</span>
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">
                      {t.title}
                    </span>
                  </span>
                  <span className="text-xs text-zinc-400">{t.heat} heat</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
          최근 추가된 표제어
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {recent.map((l) => (
            <li key={l.id}>
              <Link
                href={`/w/${encodeURIComponent(l.slug)}`}
                className="inline-block rounded-full border border-zinc-200 bg-white px-3 py-1 text-sm hover:border-violet-300 dark:border-zinc-700 dark:bg-zinc-950"
              >
                {l.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
        <strong className="font-semibold">데모 계정:</strong>{" "}
        <code className="rounded bg-white/80 px-1 dark:bg-zinc-900">demo</code> /{" "}
        <code className="rounded bg-white/80 px-1 dark:bg-zinc-900">demo1234</code>
        · 모더{" "}
        <code className="rounded bg-white/80 px-1 dark:bg-zinc-900">moderator</code> /{" "}
        <code className="rounded bg-white/80 px-1 dark:bg-zinc-900">demo1234</code>
      </section>
    </div>
  );
}
