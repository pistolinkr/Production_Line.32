import Link from "next/link";
import { listDiscussions } from "@/lib/queries";

interface Props {
  searchParams: { e?: string };
}

const errMsg: Record<string, string> = {
  missing: "내용을 입력해 주세요.",
  lemma: "표제어를 찾을 수 없습니다.",
};

export default function DiscussionHubPage({ searchParams }: Props) {
  const posts = listDiscussions(60);
  const err = searchParams.e && errMsg[searchParams.e];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          토론 허브
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          표제어와 정의에 달린 최근 토론입니다.
        </p>
      </div>
      {err && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900 dark:border-rose-800 dark:bg-rose-950/40">
          {err}
        </div>
      )}
      <ul className="space-y-4">
        {posts.map((p) => (
          <li
            key={p.id}
            className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Link
                href={`/w/${encodeURIComponent(p.lemmaSlug)}#discussion`}
                className="font-semibold text-violet-700 hover:underline dark:text-violet-400"
              >
                {p.lemmaTitle}
              </Link>
              <span className="text-xs text-zinc-400">{p.createdAt}</span>
            </div>
            <p className="mt-1 text-sm text-zinc-500">{p.authorDisplayName}</p>
            <p className="mt-2 whitespace-pre-wrap text-zinc-800 dark:text-zinc-200">
              {p.body}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
