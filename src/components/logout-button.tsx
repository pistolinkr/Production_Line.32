"use client";

import { logoutAction } from "@/app/actions";

export function LogoutButton() {
  return (
    <form action={() => logoutAction()}>
      <button
        type="submit"
        className="text-xs text-zinc-500 underline-offset-2 hover:underline dark:text-zinc-400"
      >
        나가기
      </button>
    </form>
  );
}
