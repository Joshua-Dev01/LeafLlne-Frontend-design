import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fail } from "../../Events/components/eventShared";
import * as api from "../apis/spacesApi";
import type { MemberAction } from "../types/communityTypes";

export const useSpaceList = () => useQuery({ queryKey: ["spaces"], queryFn: api.getSpacesApi, refetchInterval: 30_000 });

export const useSpace = (id: string | null) =>
  useQuery({ queryKey: ["space", id], queryFn: () => api.getSpaceApi(id!), enabled: !!id, refetchInterval: 15_000 });

export const useEnterSpace = () => ({
  create: useMutation({ mutationFn: api.createSpaceApi, onError: fail }),
  join: useMutation({ mutationFn: api.joinSpaceApi, onError: fail }),
});

export const useSpaceActions = (id: string) => {
  const qc = useQueryClient();
  const options = { onSuccess: () => qc.invalidateQueries({ queryKey: ["space", id] }), onError: fail };
  return {
    focus: useMutation({ mutationFn: () => api.startFocusApi(id), ...options }),
    addChannel: useMutation({ mutationFn: (name: string) => api.addChannelApi(id, name), ...options }),
    member: useMutation({ mutationFn: (v: { userId: string; action: MemberAction }) => api.memberActionApi(id, v.userId, v.action), ...options }),
    leave: useMutation({ mutationFn: () => api.leaveSpaceApi(id), onError: fail }),
  };
};

/** Checks for new messages every 3 seconds. */
export const useMessages = (spaceId: string, channelId: string) => {
  const qc = useQueryClient();
  const key = ["space-messages", channelId];
  const options = { onSuccess: () => qc.invalidateQueries({ queryKey: key }), onError: fail };
  return {
    list: useQuery({ queryKey: key, queryFn: () => api.getMessagesApi(spaceId, channelId), refetchInterval: 3000 }),
    send: useMutation({ mutationFn: (v: { text: string; replyTo?: string }) => api.sendMessageApi(spaceId, channelId, v.text, v.replyTo), ...options }),
    remove: useMutation({ mutationFn: (messageId: string) => api.deleteMessageApi(spaceId, messageId), ...options }),
  };
};
