"use client";

import { postDiscussionAction } from "@/app/actions";
import type { DefinitionRow } from "@/lib/queries";

interface Props {
  lemmaSlug: string;
  definitions: DefinitionRow[];
  defaultDefinitionId?: number;
}

export function DiscussionForm({
  lemmaSlug,
  definitions,
  defaultDefinitionId,
}: Props) {
  return (
    <div className="space-y-6">
      <form
        action={postDiscussionAction}
        className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
      >
        <input type="hidden" name="lemmaSlug" value={lemmaSlug} />
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          이 표제어에 대한 의견을 남겨 주세요.
          <textarea
            name="body"
            required
            rows={4}
            className="mt-2 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
            placeholder="맥락·뉘앙스·출처 등을 나눠 주세요."
          />
        </label>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label className="text-sm text-zinc-600 dark:text-zinc-400">
            특정 정의에 달기 (선택)
            <select
              name="definitionId"
              className="mt-1 block rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-sm dark:border-zinc-600 dark:bg-zinc-900"
              defaultValue={
                defaultDefinitionId !== undefined &&
                definitions.some((d) => d.id === defaultDefinitionId)
                  ? String(defaultDefinitionId)
                  : ""
              }
            >
              <option value="">전체 표제어 토론</option>
              {definitions.map((d) => (
                <option key={d.id} value={d.id}>
                  정의 #{d.id}: {d.body.slice(0, 40)}
                  {d.body.length > 40 ? "…" : ""}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
          >
            등록
          </button>
        </div>
      </form>
      <p className="text-xs text-zinc-500">
        로그인한 사용자만 토론을 남길 수 있습니다.
      </p>
    </div>
  );
}
