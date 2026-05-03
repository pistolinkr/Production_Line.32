import Link from "next/link";
import { registerAction } from "@/app/actions";

interface Props {
  searchParams: { e?: string };
}

const messages: Record<string, string> = {
  missing: "모든 필드를 입력해 주세요.",
  short: "비밀번호는 6자 이상이어야 합니다.",
  taken: "이미 사용 중인 아이디입니다.",
};

export default function RegisterPage({ searchParams }: Props) {
  const err = searchParams.e && messages[searchParams.e];

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        회원가입
      </h1>
      {err && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900 dark:border-rose-800 dark:bg-rose-950/40">
          {err}
        </div>
      )}
      <form
        action={registerAction}
        className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950"
      >
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          표시 이름
          <input
            name="displayName"
            required
            className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
          />
        </label>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          아이디
          <input
            name="username"
            required
            autoComplete="username"
            className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
          />
        </label>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          비밀번호 (6자 이상)
          <input
            name="password"
            type="password"
            required
            autoComplete="new-password"
            className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
          />
        </label>
        <button
          type="submit"
          className="w-full rounded-xl bg-zinc-900 py-2.5 text-sm font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
        >
          가입하기
        </button>
      </form>
      <p className="text-center text-sm text-zinc-500">
        이미 계정이 있으신가요?{" "}
        <Link href="/login" className="text-violet-600 hover:underline">
          로그인
        </Link>
      </p>
    </div>
  );
}
