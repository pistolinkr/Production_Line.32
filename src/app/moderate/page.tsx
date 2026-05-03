import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { listPendingDefinitions, listReportsPending } from "@/lib/queries";
import {
  approveDefinitionAction,
  resolveReportAction,
} from "@/app/actions";

export default function ModeratePage({
  searchParams,
}: {
  searchParams: { e?: string };
}) {
  const user = getSessionUser();
  if (!user || user.role !== "moderator") notFound();

  const pendingDefs = listPendingDefinitions();
  const reports = listReportsPending();
  const flash =
    searchParams.e === "no_pending"
      ? "이미 처리되었거나 대기 중인 정의가 없습니다."
      : null;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          검토 · 신고 대기열
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          정의 검토 중 항목과 신고 접수를 처리합니다.
        </p>
      </div>

      {flash && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40">
          {flash}
        </div>
      )}

      <section>
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          정의 검토 중 ({pendingDefs.length})
        </h2>
        <ul className="mt-4 space-y-3">
          {pendingDefs.length === 0 && (
            <li className="text-sm text-zinc-500">대기 중인 정의가 없습니다.</li>
          )}
          {pendingDefs.map((d) => (
            <li
              key={d.id}
              className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950 sm:flex-row sm:items-start sm:justify-between"
            >
              <div>
                <Link
                  href={`/w/${encodeURIComponent(d.lemmaSlug)}`}
                  className="font-semibold text-violet-700 hover:underline dark:text-violet-400"
                >
                  {d.lemmaTitle}
                </Link>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {d.body.slice(0, 200)}
                  {d.body.length > 200 ? "…" : ""}
                </p>
                <p className="mt-2 text-xs text-zinc-400">
                  {d.authorDisplayName} · {d.createdAt}
                </p>
              </div>
              <form action={approveDefinitionAction.bind(null, d.id)}>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  승인 · 공개
                </button>
              </form>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          신고 접수 ({reports.length})
        </h2>
        <ul className="mt-4 space-y-3">
          {reports.length === 0 && (
            <li className="text-sm text-zinc-500">대기 중인 신고가 없습니다.</li>
          )}
          {reports.map((r) => (
            <li
              key={r.id}
              className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50/50 p-4 dark:border-rose-900/50 dark:bg-rose-950/20 sm:flex-row sm:items-start sm:justify-between"
            >
              <div>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {r.targetType} #{r.targetId}
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">
                  {r.reason}
                </p>
                <p className="mt-2 text-xs text-zinc-400">{r.createdAt}</p>
              </div>
              <form action={resolveReportAction.bind(null, r.id)}>
                <button
                  type="submit"
                  className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900"
                >
                  처리 완료
                </button>
              </form>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
