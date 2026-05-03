/** 한국형 말투·태그 (MVP 스펙) */
export const SPEECH_STYLES = ["급식체", "커뮤체", "디시체"] as const;

export const PLATFORMS = [
  "인스타그램",
  "디시인사이드",
  "X(트위터)",
  "유튜브",
  "틱톡",
  "디스코드",
  "네이버 카페",
  "기타",
] as const;

export const GENERATIONS = ["10대", "20대", "30대+", "전 연령"] as const;

export const CATEGORIES = [
  { slug: "game", label: "게임" },
  { slug: "community", label: "커뮤니티" },
  { slug: "sns", label: "SNS" },
  { slug: "broadcast", label: "방송·예능" },
  { slug: "school", label: "학교·일상" },
  { slug: "meme", label: "밈·유행" },
] as const;

export type SpeechStyle = (typeof SPEECH_STYLES)[number];
export type Platform = (typeof PLATFORMS)[number];
export type Generation = (typeof GENERATIONS)[number];
