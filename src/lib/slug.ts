/** 표제어를 URL 안전 slug로 변환 (한글 유지) */
export function slugifyLemma(title: string): string {
  return title
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}
