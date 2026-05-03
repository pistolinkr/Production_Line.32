"use client";

import { useTransition } from "react";
import { voteAction } from "@/app/actions";

interface Props {
  definitionId: number;
  upvotes: number;
  downvotes: number;
  myVote: 1 | -1 | 0;
}

export function VoteButtons({ definitionId, upvotes, downvotes, myVote }: Props) {
  const [pending, startTransition] = useTransition();

  function handle(v: 1 | -1) {
    startTransition(async () => {
      await voteAction(definitionId, v);
    });
  }

  const score = upvotes - downvotes;

  return (
    <div className="flex shrink-0 flex-col items-center gap-1">
      <button
        type="button"
        aria-label="추천"
        disabled={pending}
        onClick={() => handle(1)}
        className={`rounded-lg px-2 py-1 text-lg transition active:scale-95 ${
          myVote === 1
            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
            : "bg-zinc-100 text-zinc-600 hover:bg-emerald-50 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-emerald-950/40"
        }`}
      >
        👍
      </button>
      <span className="text-sm font-semibold tabular-nums text-zinc-800 dark:text-zinc-200">
        {score}
      </span>
      <button
        type="button"
        aria-label="비추천"
        disabled={pending}
        onClick={() => handle(-1)}
        className={`rounded-lg px-2 py-1 text-lg transition active:scale-95 ${
          myVote === -1
            ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200"
            : "bg-zinc-100 text-zinc-600 hover:bg-rose-50 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-rose-950/40"
        }`}
      >
        👎
      </button>
      <span className="text-[10px] text-zinc-400">
        {upvotes}/{downvotes}
      </span>
    </div>
  );
}
