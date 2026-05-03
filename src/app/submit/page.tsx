import { SubmitForm } from "@/components/submit-form";

interface Props {
  searchParams: { lemma?: string };
}

export default function SubmitPage({ searchParams }: Props) {
  const initialLemma = searchParams.lemma ?? "";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          정의 제출
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          이 표현은 <strong>어디서</strong>, <strong>누구끼리</strong> 쓰이나요?
          예문 한 줄만 있어도 큰 도움이 됩니다.
        </p>
      </div>
      <SubmitForm initialLemma={initialLemma} />
    </div>
  );
}
