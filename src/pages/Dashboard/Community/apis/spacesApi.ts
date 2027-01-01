import axiosInstance from "../../../../services/apis";
import { apiDelete, apiGet, apiPost } from "../../../../services/apiCall";
import type { MemberAction, Message, Space, SpaceList } from "../types/communityTypes";

const BASE = "/community/spaces";
const messages = (spaceId: string, channelId: string) => `${BASE}/${spaceId}/channels/${channelId}/messages`;

export const getSpacesApi = () => apiGet<SpaceList>(BASE);
export const getSpaceApi = (id: string) => apiGet<Space>(`${BASE}/${id}`);
export const createSpaceApi = (body: { name: string; isPrivate: boolean }) => apiPost<{ id: string }, object>(BASE, body);
export const joinSpaceApi = (body: { id?: string; code?: string }) => apiPost<{ id: string }, object>(`${BASE}/join`, body);
export const leaveSpaceApi = (id: string) => apiPost(`${BASE}/${id}/leave`, {});
export const startFocusApi = (id: string) => apiPost(`${BASE}/${id}/focus`, {});
export const addChannelApi = (id: string, name: string) => apiPost(`${BASE}/${id}/channels`, { name });
export const memberActionApi = (id: string, userId: string, action: MemberAction) =>
  apiPost(`${BASE}/${id}/members/${userId}/${action}`, {});

export const getMessagesApi = (spaceId: string, channelId: string) =>
  apiGet<{ messages: Message[] }>(messages(spaceId, channelId));
export const sendMessageApi = (spaceId: string, channelId: string, text: string, replyTo?: string) =>
  apiPost(messages(spaceId, channelId), { text, replyTo });
export const deleteMessageApi = (spaceId: string, messageId: string) => apiDelete(`${BASE}/${spaceId}/messages/${messageId}`);

export const updateSpaceApi = (id: string, body: FormData) =>
  axiosInstance.patch(`${BASE}/${id}`, body, { headers: { "Content-Type": "multipart/form-data" } });
export const deleteSpaceApi = (id: string) => apiDelete(`${BASE}/${id}`);
