"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { submitDefinitionAction } from "@/app/actions";
import {
  SPEECH_STYLES,
  PLATFORMS,
  GENERATIONS,
  CATEGORIES,
} from "@/lib/constants";

interface Props {
  initialLemma: string;
}

export function SubmitForm({ initialLemma }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const fd = new FormData(e.currentTarget);
    const res = await submitDefinitionAction(fd);
    setPending(false);
    if (res && "error" in res && res.error) {
      setError(res.error);
      return;
    }
    if (res && "ok" in res && res.ok) {
      router.push(
        `/w/${encodeURIComponent(res.slug)}${res.pendingReview ? "?pending=1" : ""}`
      );
      router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="font-semibold text-zinc-900 dark:text-zinc-50">
          필수 정보
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          표제어와 정의만으로도 제출할 수 있습니다. 예문을 추가하면 더 좋아요.
        </p>
        <div className="mt-4 space-y-4">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            표제어 (단어·표현)
            <input
              name="lemmaTitle"
              required
              defaultValue={initialLemma}
              className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
              placeholder="예: 갓생"
            />
          </label>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            정의
            <textarea
              name="body"
              required
              rows={4}
              className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
              placeholder="짧고 명확하게 의미를 적어 주세요."
            />
          </label>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            예문 (선택 · 줄바꿈으로 여러 개)
            <textarea
              name="example"
              rows={3}
              className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
              placeholder={'예: 오늘도 갓생 살았다 ㅋㅋ'}
            />
          </label>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            문화·밈 맥락 (선택)
            <textarea
              name="culturalContext"
              rows={3}
              className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
              placeholder="유행 배경, 미디어, 커뮤니티 등을 적어 주세요."
            />
          </label>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            이미지 URL (선택)
            <input
              name="imageUrl"
              type="url"
              className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
              placeholder="https://..."
            />
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="font-semibold text-zinc-900 dark:text-zinc-50">
          한국형 태그
        </h2>
        <fieldset className="mt-4 space-y-3">
          <legend className="text-sm text-zinc-600 dark:text-zinc-400">
            말투 (급식체 / 커뮤체 / 디시체)
          </legend>
          <div className="flex flex-wrap gap-3">
            {SPEECH_STYLES.map((s) => (
              <label key={s} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="speechStyles" value={s} />
                {s}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-6 space-y-3">
          <legend className="text-sm text-zinc-600 dark:text-zinc-400">
            사용 플랫폼
          </legend>
          <div className="flex flex-wrap gap-3">
            {PLATFORMS.map((p) => (
              <label key={p} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="platforms" value={p} />
                {p}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-6 space-y-3">
          <legend className="text-sm text-zinc-600 dark:text-zinc-400">
            세대
          </legend>
          <div className="flex flex-wrap gap-3">
            {GENERATIONS.map((g) => (
              <label key={g} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="generations" value={g} />
                {g}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-6 space-y-3">
          <legend className="text-sm text-zinc-600 dark:text-zinc-400">
            카테고리
          </legend>
          <div className="flex flex-wrap gap-3">
            {CATEGORIES.map((c) => (
              <label key={c.slug} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="categories" value={c.slug} />
                {c.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
      >
        {pending ? "제출 중…" : "제출하기"}
      </button>
    </form>
  );
}
