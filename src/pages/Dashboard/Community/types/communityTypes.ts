export type Author = { id: string; name: string; picture: string | null };



export type MemberRole = "owner" | "admin" | "member";
export type MemberAction = "promote" | "demote" | "remove";
export type Member = Author & { role: MemberRole };
export type Channel = { id: string; name: string; adminOnly: boolean };

export type Space = {
  id: string;
  name: string;
  me: string;
  picture: string | null;
  description: string;
  isPrivate: boolean;
  isAdmin: boolean;
  isOwner: boolean;
  inviteCode: string | null;
  focusEndsAt: string | null;
  channels: Channel[];
  members: Member[];
};

export type SpaceList = {
  mine: { id: string; name: string; picture: string | null }[];
  discover: { id: string; name: string; picture: string | null; members: number }[];
};

export type Message = {
  id: string;
  text: string;
  createdAt: string;
  canDelete: boolean;
  author: Author;
  reply: { name: string; text: string } | null;
};
