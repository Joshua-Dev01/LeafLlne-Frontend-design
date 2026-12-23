import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { handleResponse } from "../../../../utils/handleErrors";
import {
  cancelEventApi,
  createEventApi,
  deleteEventApi,
  deleteUpdateApi,
  followOrganizerApi,
  getEventApi,
  getEventsApi,
  getFollowingFeedApi,
  getGoingEventsApi,
  getMyEventsApi,
  getOrganizerApi,
  getShareApi,
  getUpdatesApi,
  postUpdateApi,
  reinstateEventApi,
  toggleGoingApi,
  toggleInterestApi,
  unfollowOrganizerApi,
  updateEventApi,
} from "../apis/eventsApi";
import type { EventListParams, EventItem } from "../types/eventTypes";

const KEY = "events";

/* ── Queries ── */
export const useEvents = (params: EventListParams, enabled = true) =>
  useQuery({
    queryKey: [KEY, "list", params],
    queryFn: () => getEventsApi(params),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useMyEvents = (enabled = true) =>
  useQuery({ queryKey: [KEY, "mine"], queryFn: getMyEventsApi, enabled });

export const useGoingEvents = (enabled = true) =>
  useQuery({ queryKey: [KEY, "going"], queryFn: getGoingEventsApi, enabled });

export const useFollowingEvents = (page: number, limit: number, enabled = true) =>
  useQuery({
    queryKey: [KEY, "following", page, limit],
    queryFn: () => getFollowingFeedApi(page, limit),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useEvent = (id?: string) =>
  useQuery({
    queryKey: [KEY, "detail", id],
    queryFn: () => getEventApi(id as string),
    enabled: !!id,
  });

export const useEventShare = (id?: string, enabled = true) =>
  useQuery({
    queryKey: [KEY, "share", id],
    queryFn: () => getShareApi(id as string),
    enabled: !!id && enabled,
    staleTime: 5 * 60 * 1000,
  });

export const useEventUpdates = (id?: string) =>
  useQuery({
    queryKey: [KEY, "updates", id],
    queryFn: () => getUpdatesApi(id as string),
    enabled: !!id,
  });

export const useOrganizer = (userId?: string, enabled = true) =>
  useQuery({
    queryKey: [KEY, "organizer", userId],
    queryFn: () => getOrganizerApi(userId as string),
    enabled: !!userId && enabled,
  });

/* ── Mutations ── */
const useRefreshEvents = () => {
  const qc = useQueryClient();
  return (event?: EventItem) => {
    if (event) qc.setQueryData([KEY, "detail", event.id], event);
    qc.invalidateQueries({ queryKey: [KEY, "list"] });
    qc.invalidateQueries({ queryKey: [KEY, "mine"] });
    qc.invalidateQueries({ queryKey: [KEY, "going"] });
    qc.invalidateQueries({ queryKey: [KEY, "following"] });
  };
};

export const useToggleGoing = () => {
  const refresh = useRefreshEvents();
  return useMutation({
    mutationFn: toggleGoingApi,
    onSuccess: (data) => {
      refresh(data);
      if (data.rsvp === "going") toast.success(`You’re going to ${data.title}`);
      else if (data.rsvp === "waitlisted")
        toast.success(data.message ?? "You’re on the waitlist");
      else toast.success("RSVP removed");
    },
    onError: (error) => handleResponse({ error }),
  });
};

export const useToggleInterest = () => {
  const refresh = useRefreshEvents();
  return useMutation({
    mutationFn: toggleInterestApi,
    onSuccess: (data) => {
      refresh(data);
      toast.success(
        data.viewer.isInterested ? "Marked as interested" : "Removed from interested",
      );
    },
    onError: (error) => handleResponse({ error }),
  });
};

export const useCreateEvent = () => {
  const refresh = useRefreshEvents();
  return useMutation({
    mutationFn: createEventApi,
    onSuccess: (data) => {
      refresh(data.event);
      toast.success("Event published");
    },
    onError: (error) => handleResponse({ error }),
  });
};

export const useUpdateEvent = (id: string) => {
  const refresh = useRefreshEvents();
  return useMutation({
    mutationFn: (form: FormData) => updateEventApi(id, form),
    onSuccess: (data) => {
      refresh(data.event);
      toast.success("Changes saved");
    },
    onError: (error) => handleResponse({ error }),
  });
};

export const useDeleteEvent = () => {
  const refresh = useRefreshEvents();
  return useMutation({
    mutationFn: deleteEventApi,
    onSuccess: () => {
      refresh();
      toast.success("Event deleted");
    },
    onError: (error) => handleResponse({ error }),
  });
};

export const useCancelEvent = (id: string) => {
  const refresh = useRefreshEvents();
  return useMutation({
    mutationFn: (reason: string) => cancelEventApi(id, reason),
    onSuccess: (data) => {
      refresh(data.event);
      toast.success("Event cancelled. Attendees have been notified.");
    },
    onError: (error) => handleResponse({ error }),
  });
};

export const useReinstateEvent = (id: string) => {
  const refresh = useRefreshEvents();
  return useMutation({
    mutationFn: () => reinstateEventApi(id),
    onSuccess: (data) => {
      refresh(data.event);
      toast.success("Event reinstated");
    },
    onError: (error) => handleResponse({ error }),
  });
};

export const usePostUpdate = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { text: string; pinned: boolean; notify: boolean }) =>
      postUpdateApi(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [KEY, "updates", id] });
      toast.success("Update posted");
    },
    onError: (error) => handleResponse({ error }),
  });
};

export const useDeleteUpdate = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (updateId: string) => deleteUpdateApi(id, updateId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [KEY, "updates", id] });
      toast.success("Update deleted");
    },
    onError: (error) => handleResponse({ error }),
  });
};

export const useToggleFollow = (userId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (following: boolean) =>
      following ? unfollowOrganizerApi(userId) : followOrganizerApi(userId),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: [KEY, "organizer", userId] });
      qc.invalidateQueries({ queryKey: [KEY, "following"] });
      toast.success(data.following ? "You’re following this organizer" : "Unfollowed");
    },
    onError: (error) => handleResponse({ error }),
  });
};
