export type Author = { id: string; name: string; picture: string | null };

export type Post = {
  id: string;
  author: Author;
  text: string;
  category: string;
  image: string | null;
  likeCount: number;
  commentCount: number;
  liked: boolean;
  saved: boolean;
  mine: boolean;
  solvedCommentId: string | null;
  edited: boolean;
  createdAt: string;
};

export type PostComment = { id: string; parentId: string | null; text: string; author: Author; mine: boolean };
export type FeedPage = { posts: Post[]; next: number | null };
export type TrendingTag = { tag: string; count: number };
export type NewPost = { text: string; category: string; image: File | null };

export type MemberRole = "owner" | "admin" | "member";
export type MemberAction = "promote" | "demote" | "remove";
export type Member = Author & { role: MemberRole };
export type Channel = { id: string; name: string; adminOnly: boolean };

export type Space = {
  id: string;
  name: string;
  me: string;
  isAdmin: boolean;
  isOwner: boolean;
  inviteCode: string | null;
  focusEndsAt: string | null;
  channels: Channel[];
  members: Member[];
};

export type SpaceList = {
  mine: { id: string; name: string }[];
  discover: { id: string; name: string; members: number }[];
};

export type Message = {
  id: string;
  text: string;
  createdAt: string;
  canDelete: boolean;
  author: Author;
  reply: { name: string; text: string } | null;
};
