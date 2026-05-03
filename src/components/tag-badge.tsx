import type { ReactNode } from "react";

const variants = {
  speech:
    "bg-fuchsia-100 text-fuchsia-900 dark:bg-fuchsia-950 dark:text-fuchsia-100",
  platform:
    "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-100",
  generation:
    "bg-lime-100 text-lime-900 dark:bg-lime-950 dark:text-lime-100",
  category:
    "bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-100",
};

export function TagBadge({
  children,
  variant,
}: {
  children: ReactNode;
  variant: keyof typeof variants;
}) {
  return (
    <span
      title={
        variant === "speech"
          ? "말투 태그"
          : variant === "platform"
            ? "사용 플랫폼"
            : variant === "generation"
              ? "세대"
              : "카테고리"
      }
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${variants[variant]}`}
    >
      {children}
    </span>
  );
}
