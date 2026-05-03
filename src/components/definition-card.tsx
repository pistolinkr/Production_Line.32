import Image from "next/image";
import Link from "next/link";
import type { DefinitionRow } from "@/lib/queries";
import { TagBadge } from "./tag-badge";
import { VoteButtons } from "./vote-buttons";
import { ReportDefinitionButton } from "./report-definition-button";

interface Props {
  definition: DefinitionRow;
  lemmaSlug: string;
}

export function DefinitionCard({ definition, lemmaSlug }: Props) {
  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700">
      <div className="flex gap-3">
        <VoteButtons
          definitionId={definition.id}
          upvotes={definition.upvotes}
          downvotes={definition.downvotes}
          myVote={definition.myVote}
        />
        <div className="min-w-0 flex-1 space-y-3">
          <p className="whitespace-pre-wrap text-base leading-relaxed text-zinc-900 dark:text-zinc-100">
            {definition.body}
          </p>
          {definition.examples.length > 0 && (
            <div className="rounded-xl bg-zinc-50 px-3 py-2 text-sm text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                예문
              </p>
              <ul className="list-inside list-disc space-y-1">
                {definition.examples.map((ex: string, i: number) => (
                  <li key={i}>{ex}</li>
                ))}
              </ul>
            </div>
          )}
          {definition.culturalContext && (
            <details className="rounded-xl border border-violet-200 bg-violet-50/80 px-3 py-2 dark:border-violet-900/50 dark:bg-violet-950/40">
              <summary className="cursor-pointer text-sm font-semibold text-violet-900 dark:text-violet-200">
                문화·밈 맥락 펼치기
              </summary>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-violet-950 dark:text-violet-100">
                {definition.culturalContext}
              </p>
            </details>
          )}
          {definition.imageUrl && (
            <div className="relative aspect-video w-full max-w-md overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700">
              <Image
                src={definition.imageUrl}
                alt="정의 관련 이미지"
                fill
                className="object-contain bg-zinc-100 dark:bg-zinc-900"
                sizes="(max-width:768px) 100vw, 400px"
                unoptimized
              />
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {definition.speechStyles.map((t: string) => (
              <TagBadge key={t} variant="speech">
                {t}
              </TagBadge>
            ))}
            {definition.platforms.map((t: string) => (
              <TagBadge key={t} variant="platform">
                {t}
              </TagBadge>
            ))}
            {definition.generations.map((t: string) => (
              <TagBadge key={t} variant="generation">
                {t}
              </TagBadge>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 text-sm text-zinc-500 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                {definition.authorDisplayName}
              </span>
              {definition.trustBadge && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                  {definition.trustBadge}
                </span>
              )}
              <span className="text-xs text-zinc-400">
                @{definition.authorUsername}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <ReportDefinitionButton
                definitionId={definition.id}
                lemmaSlug={lemmaSlug}
              />
              <Link
                href={`/w/${encodeURIComponent(lemmaSlug)}?replyDef=${definition.id}#discussion`}
                className="text-xs text-violet-600 hover:underline dark:text-violet-400"
              >
                이 정의에 토론 남기기
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
