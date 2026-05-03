import type { DiscussionPost } from "@/types/models";

export function DiscussionThread({ posts }: { posts: DiscussionPost[] }) {
  if (posts.length === 0) {
    return (
      <p className="text-sm text-zinc-500">
        아직 토론이 없습니다. 첫 의견을 남겨 주세요.
      </p>
    );
  }
  return (
    <ul className="space-y-3">
      {posts.map((p) => (
        <li
          key={p.id}
          id={p.definitionId ? `discuss-def-${p.definitionId}-${p.id}` : `discuss-${p.id}`}
          className="rounded-xl border border-zinc-200 bg-zinc-50/80 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/40"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              {p.authorDisplayName}
            </span>
            <time className="text-xs text-zinc-400">{p.createdAt}</time>
          </div>
          {p.definitionId && (
            <p className="mt-1 text-xs text-violet-600 dark:text-violet-400">
              정의 #{p.definitionId} 스레드
            </p>
          )}
          <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">
            {p.body}
          </p>
        </li>
      ))}
    </ul>
  );
}
