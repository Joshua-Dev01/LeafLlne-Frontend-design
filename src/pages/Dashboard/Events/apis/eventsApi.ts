import axiosInstance from "../../../../services/apis";
import { apiDelete, apiGet, apiPost } from "../../../../services/apiCall";
import type {
  EventItem,
  EventListParams,
  EventShareInfo,
  OrganizerProfile,
  PaginatedEvents,
  PaginatedUpdates,
  RsvpResponse,
} from "../types/eventTypes";

const MULTIPART = { headers: { "Content-Type": "multipart/form-data" } };

const toQuery = (params: Record<string, string | number | undefined | null>) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : "";
};

/** Where the .ics file for an event is served (public endpoint). */
export const calendarFileUrl = (id: string) =>
  `${import.meta.env.VITE_API_BASE_URL}/events/${id}/calendar`;

/* ── Browse ── */
export const getEventsApi = (p: EventListParams): Promise<PaginatedEvents> =>
  apiGet(`/events${toQuery({ ...p })}`);

export const getMyEventsApi = (): Promise<EventItem[]> => apiGet("/events/mine");
export const getGoingEventsApi = (): Promise<EventItem[]> => apiGet("/events/going");

export const getFollowingFeedApi = (page = 1, limit = 12): Promise<PaginatedEvents> =>
  apiGet(`/events/following${toQuery({ page, limit })}`);

export const getEventApi = (id: string): Promise<EventItem> => apiGet(`/events/${id}`);

export const getShareApi = (id: string): Promise<EventShareInfo> =>
  apiGet(`/events/${id}/share`);

/* ── Create / edit / delete ── */
export const createEventApi = (
  form: FormData,
): Promise<{ message: string; event: EventItem }> => apiPost("/events", form, MULTIPART);

export const updateEventApi = async (
  id: string,
  form: FormData,
): Promise<{ message: string; event: EventItem }> => {
  const res = await axiosInstance.patch(`/events/${id}`, form, MULTIPART);
  return res.data;
};

export const deleteEventApi = (id: string): Promise<{ message: string }> =>
  apiDelete(`/events/${id}`);

/* ── RSVP ── */
export const toggleGoingApi = (id: string): Promise<RsvpResponse> =>
  apiPost(`/events/${id}/going`, {});

export const toggleInterestApi = (id: string): Promise<EventItem> =>
  apiPost(`/events/${id}/interest`, {});

/* ── Host tools ── */
export const cancelEventApi = (id: string, reason: string) =>
  apiPost<{ message: string; event: EventItem }, { reason: string }>(
    `/events/${id}/cancel`,
    { reason },
  );

export const reinstateEventApi = (id: string) =>
  apiPost<{ message: string; event: EventItem }, object>(`/events/${id}/reinstate`, {});

/* ── Updates feed ── */
export const getUpdatesApi = (id: string, page = 1): Promise<PaginatedUpdates> =>
  apiGet(`/events/${id}/updates${toQuery({ page, limit: 20 })}`);

export const postUpdateApi = (
  id: string,
  body: { text: string; pinned: boolean; notify: boolean },
) => apiPost(`/events/${id}/updates`, body);

export const deleteUpdateApi = (id: string, updateId: string) =>
  apiDelete(`/events/${id}/updates/${updateId}`);

/* ── Organizers ── */
export const getOrganizerApi = (userId: string): Promise<OrganizerProfile> =>
  apiGet(`/events/organizers/${userId}`);

export const followOrganizerApi = (userId: string) =>
  apiPost<{ following: boolean; followersCount: number }, object>(
    `/events/organizers/${userId}/follow`,
    {},
  );

export const unfollowOrganizerApi = (userId: string) =>
  apiDelete<{ following: boolean; followersCount: number }>(
    `/events/organizers/${userId}/follow`,
  );
