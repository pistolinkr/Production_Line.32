import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getDefinitionsForLemma,
  getLemmaBySlug,
  getRelatedWords,
  getTimeline,
  getDefinitionHistory,
  listCategories,
  listDiscussionsForLemma,
} from "@/lib/queries";
import { getSessionUser } from "@/lib/session";
import { DefinitionCard } from "@/components/definition-card";
import { TagBadge } from "@/components/tag-badge";
import { DiscussionForm } from "@/components/discussion-form";
import { DiscussionThread } from "@/components/discussion-thread";

interface Props {
  params: { slug: string };
  searchParams: { pending?: string; replyDef?: string; reported?: string };
}

export default function WordPage({ params, searchParams }: Props) {
  const slug = decodeURIComponent(params.slug);
  const lemma = getLemmaBySlug(slug);
  if (!lemma) notFound();

  const user = getSessionUser();
  const definitions = getDefinitionsForLemma(lemma.id, user?.id ?? null);
  const related = getRelatedWords(lemma.id);
  const timeline = getTimeline(lemma.id);
  const discussions = listDiscussionsForLemma(lemma.id);

  const cats = listCategories();

  const replyDefRaw = searchParams.replyDef;
  const replyDefId =
    replyDefRaw && !Number.isNaN(parseInt(replyDefRaw, 10))
      ? parseInt(replyDefRaw, 10)
      : undefined;

  return (
    <div className="space-y-10">
      {searchParams.pending === "1" && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          제출해 주셔서 감사합니다. 정의는 <strong>검토 중</strong>이며, 승인 후
          다른 사용자에게 공개됩니다.
        </div>
      )}
      {searchParams.reported === "1" && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100">
          신고가 접수되었습니다. 검토자가 확인합니다.
        </div>
      )}

      <header className="border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <p className="text-sm text-zinc-500">표제어</p>
        <h1 className="mt-1 text-4xl font-black tracking-tight text-zinc-900 dark:text-zinc-50">
          {lemma.title}
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          Urban Dictionary형으로 여러 정의가 투표 순으로 정렬됩니다.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
          정의
        </h2>
        {definitions.length === 0 ? (
          <p className="text-zinc-500">
            아직 공개된 정의가 없습니다. 첫 정의를 작성해 보세요.
          </p>
        ) : (
          <div className="space-y-4">
            {definitions.map((d) => (
              <div key={d.id} id={`def-${d.id}`}>
                <DefinitionCard definition={d} lemmaSlug={lemma.slug} />
                <HistorySection definitionId={d.id} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
          밈 확산 타임라인
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Know Your Meme형으로 유행·변형을 시간순으로 기록합니다.
        </p>
        {timeline.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">타임라인 이벤트가 없습니다.</p>
        ) : (
          <ol className="mt-6 space-y-4 border-l-2 border-violet-200 pl-4 dark:border-violet-900">
            {timeline.map((ev) => (
              <li key={ev.id} className="relative">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-violet-500" />
                <time className="text-xs font-semibold text-violet-600 dark:text-violet-400">
                  {ev.occurredAt}
                </time>
                <p className="font-medium text-zinc-900 dark:text-zinc-100">
                  {ev.label}
                </p>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {ev.body}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section>
        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
          연관어
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {related.length === 0 ? (
            <span className="text-sm text-zinc-500">등록된 연관어가 없습니다.</span>
          ) : (
            related.map((r) => (
              <Link
                key={r.slug}
                href={`/w/${encodeURIComponent(r.slug)}`}
                className="inline-flex items-center rounded-full border border-zinc-200 px-3 py-1 text-sm hover:border-violet-400 dark:border-zinc-700"
              >
                {r.title}
              </Link>
            ))
          )}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
          카테고리 참고
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {cats.map((c) => (
            <Link key={c.slug} href={`/category/${c.slug}`}>
              <TagBadge variant="category">{c.label}</TagBadge>
            </Link>
          ))}
        </div>
      </section>

      <section id="discussion" className="scroll-mt-24 space-y-6">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
          토론
        </h2>
        <DiscussionThread posts={discussions} />
        <DiscussionForm
          lemmaSlug={lemma.slug}
          definitions={definitions}
          defaultDefinitionId={replyDefId}
        />
      </section>

      <div className="flex justify-between border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <Link href="/search" className="text-sm text-violet-600 hover:underline">
          ← 검색으로
        </Link>
        <Link href="/submit" className="text-sm text-violet-600 hover:underline">
          정의 추가 제출 →
        </Link>
      </div>
    </div>
  );
}

function HistorySection({ definitionId }: { definitionId: number }) {
  const rows = getDefinitionHistory(definitionId);
  if (rows.length === 0) return null;
  return (
    <details className="mt-2 rounded-xl border border-zinc-100 bg-zinc-50/80 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-900/50">
      <summary className="cursor-pointer font-medium text-zinc-600 dark:text-zinc-400">
        편집·검토 이력
      </summary>
      <ul className="mt-2 space-y-2 text-zinc-600 dark:text-zinc-400">
        {rows.map((h) => (
          <li key={h.id}>
            <span className="text-xs text-zinc-400">{h.createdAt}</span> ·{" "}
            {h.editorName}: {h.action}
            {h.detail ? ` — ${h.detail}` : ""}
          </li>
        ))}
      </ul>
    </details>
  );
}
