import Link from "next/link";
import { notFound } from "next/navigation";
import {
  listCategories,
  listLemmasByCategory,
  countLemmasByCategory,
} from "@/lib/queries";

interface Props {
  params: { slug: string };
}

export default function CategoryPage({ params }: Props) {
  const slug = params.slug;
  const cats = listCategories();
  const cat = cats.find((c) => c.slug === slug);
  if (!cat) notFound();

  const lemmas = listLemmasByCategory(slug);
  const total = countLemmasByCategory(slug);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-zinc-500">카테고리</p>
        <h1 className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          {cat.label}
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          등록된 표제어 약 {total}개 (중복 제거 기준).
        </p>
      </div>

      <nav className="flex flex-wrap gap-2 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        {cats.map((c) => (
          <Link
            key={c.slug}
            href={`/category/${c.slug}`}
            className={`rounded-full px-3 py-1 text-sm ${
              c.slug === slug
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300"
            }`}
          >
            {c.label}
          </Link>
        ))}
      </nav>

      {lemmas.length === 0 ? (
        <p className="text-zinc-500">이 카테고리에 아직 단어가 없습니다.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {lemmas.map((l) => (
            <li key={l.id}>
              <Link
                href={`/w/${encodeURIComponent(l.slug)}`}
                className="block rounded-xl border border-zinc-200 bg-white px-4 py-3 hover:border-violet-300 dark:border-zinc-800 dark:bg-zinc-950"
              >
                {l.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
