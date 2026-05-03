export type UserRole = "user" | "moderator";

export interface UserPublic {
  id: number;
  username: string;
  displayName: string;
  role: UserRole;
  points: number;
  level: number;
}

export interface Lemma {
  id: number;
  slug: string;
  title: string;
  createdAt: string;
}

export interface Definition {
  id: number;
  lemmaId: number;
  body: string;
  culturalContext: string | null;
  speechStyles: string[];
  platforms: string[];
  generations: string[];
  categories: string[];
  imageUrl: string | null;
  status: "pending" | "published";
  authorId: number;
  authorDisplayName: string;
  authorUsername: string;
  trustBadge: string | null;
  upvotes: number;
  downvotes: number;
  score: number;
  createdAt: string;
  examples: string[];
}

export interface DiscussionPost {
  id: number;
  lemmaId: number;
  lemmaSlug: string;
  lemmaTitle: string;
  definitionId: number | null;
  parentId: number | null;
  body: string;
  authorDisplayName: string;
  createdAt: string;
}

export interface TimelineEvent {
  id: number;
  label: string;
  body: string;
  occurredAt: string;
}
