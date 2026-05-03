"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { reportAction } from "@/app/actions";

export function ReportDefinitionButton({
  definitionId,
  lemmaSlug,
}: {
  definitionId: number;
  lemmaSlug: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await reportAction(fd);
    setOpen(false);
    router.push(`/w/${encodeURIComponent(lemmaSlug)}?reported=1`);
    router.refresh();
  }

  return (
    <div className="relative">
      <button
        type="button"
        className="text-xs text-rose-600 hover:underline dark:text-rose-400"
        onClick={() => setOpen((o) => !o)}
      >
        부적절한 콘텐츠 신고
      </button>
      {open && (
        <form
          onSubmit={onSubmit}
          className="absolute right-0 z-10 mt-2 w-64 rounded-xl border border-zinc-200 bg-white p-3 shadow-lg dark:border-zinc-700 dark:bg-zinc-950"
        >
          <input type="hidden" name="targetType" value="definition" />
          <input type="hidden" name="targetId" value={definitionId} />
          <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            신고 사유
            <textarea
              name="reason"
              required
              rows={3}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-900"
              placeholder="간단히 적어 주세요."
            />
          </label>
          <button
            type="submit"
            className="mt-2 w-full rounded-lg bg-rose-600 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            신고 접수
          </button>
        </form>
      )}
    </div>
  );
}
