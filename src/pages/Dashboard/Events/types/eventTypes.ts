export const EVENT_CATEGORIES = [
  "Academic",
  "Campus Life",
  "Career",
  "Competition",
  "Social",
  "Cultural",
  "Sports",
  "Other",
] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export const EVENT_MODES = ["physical", "online", "hybrid"] as const;
export type EventMode = (typeof EVENT_MODES)[number];

export type EventStatus = "upcoming" | "live" | "ended" | "cancelled";

export interface EventViewer {
  isCreator: boolean;
  isHost: boolean;
  isGoing: boolean;
  isInterested: boolean;
  isWaitlisted: boolean;
  waitlistPosition: number | null;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  mode: EventMode;
  image?: string;
  createdBy: string;
  creatorName: string;
  coHosts: string[];
  date: string;
  startTime: string;
  endTime?: string;
  endsAt: string;
  location?: string;
  onlineLink?: string;
  capacity?: number;
  goingCount: number;
  interestedCount: number;
  waitlistCount: number;
  cancelledAt?: string;
  cancelReason?: string;
  status: EventStatus;
  spotsLeft: number | null;
  isFull: boolean;
  viewer: EventViewer;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedEvents {
  total: number;
  page: number;
  pages: number;
  events: EventItem[];
}

export type EventSort = "date" | "latest" | "popular" | "relevance";
export type EventListStatus = "upcoming" | "live" | "ended" | "active" | "cancelled";

export interface EventListParams {
  search?: string;
  category?: string;
  mode?: string;
  status?: EventListStatus;
  from?: string;
  to?: string;
  sort?: EventSort;
  page?: number;
  limit?: number;
}

export type RsvpState = "going" | "waitlisted" | "none";
export type RsvpResponse = EventItem & { rsvp: RsvpState; message?: string };

export interface EventUpdateItem {
  id: string;
  eventId: string;
  authorId: string;
  authorName: string;
  text: string;
  pinned: boolean;
  createdAt: string;
}

export interface PaginatedUpdates {
  total: number;
  page: number;
  pages: number;
  updates: EventUpdateItem[];
}

export interface EventShareInfo {
  shareLink: string;
  calendar: { google: string; outlook: string };
}

export interface OrganizerProfile {
  id: string;
  name: string;
  picture: string | null;
  followersCount: number;
  eventsCount: number;
  isFollowing: boolean;
}

/** Values the create / edit form works with (datetime-local strings). */
export interface EventFormValues {
  title: string;
  description: string;
  category: EventCategory;
  mode: EventMode;
  startTime: string;
  endTime: string;
  location: string;
  onlineLink: string;
  capacity: string;
}
