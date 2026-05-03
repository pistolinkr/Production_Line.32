import Link from "next/link";
import { searchLemmas } from "@/lib/queries";
import { SearchBox } from "./search-box";

interface Props {
  searchParams: { q?: string };
}

export default function SearchPage({ searchParams }: Props) {
  const q = searchParams.q ?? "";
  const results = searchLemmas(q, 40);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          단어 검색
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          표제어를 입력하면 등록된 단어를 찾아 드립니다.
        </p>
      </div>

      <SearchBox initialQuery={q} />

      {q.trim() && results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-12 text-center dark:border-zinc-700 dark:bg-zinc-900/50">
          <p className="text-lg font-medium text-zinc-700 dark:text-zinc-300">
            ‘{q}’에 대한 결과가 없어요
          </p>
          <p className="mt-2 text-sm text-zinc-500">
            이 단어를 어떻게 쓰나요? 첫 정의를 남겨 주세요.
          </p>
          <Link
            href={`/submit?lemma=${encodeURIComponent(q)}`}
            className="mt-6 inline-block rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
          >
            정의 제출하기
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
          {results.map((l) => (
            <li key={l.id}>
              <Link
                href={`/w/${encodeURIComponent(l.slug)}`}
                className="block px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {l.title}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
