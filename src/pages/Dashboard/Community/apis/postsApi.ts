import axiosInstance from "../../../../services/apis";
import { apiDelete, apiGet, apiPost } from "../../../../services/apiCall";
import type { FeedPage, NewPost, PostComment, TrendingTag } from "../types/communityTypes";

const BASE = "/community/posts";

export const getFeedApi = (tab: string, tag: string, page: number) =>
  apiGet<FeedPage>(`${BASE}?tab=${tab}&tag=${encodeURIComponent(tag)}&page=${page}`);

export const createPostApi = ({ text, category, image }: NewPost) => {
  const form = new FormData();
  form.append("text", text);
  form.append("category", category);
  if (image) form.append("image", image);
  return axiosInstance.post(BASE, form, { headers: { "Content-Type": "multipart/form-data" } });
};

export const editPostApi = (id: string, text: string) => axiosInstance.patch(`${BASE}/${id}`, { text });
export const deletePostApi = (id: string) => apiDelete(`${BASE}/${id}`);
export const postActionApi = (id: string, action: "like" | "save" | "report") => apiPost(`${BASE}/${id}/${action}`, {});

export const solvePostApi = (id: string, commentId: string | null) => apiPost(`${BASE}/${id}/solve`, { commentId });
export const getCommentsApi = (postId: string) => apiGet<{ comments: PostComment[] }>(`${BASE}/${postId}/comments`);
export const addCommentApi = (postId: string, text: string, parentId?: string) =>
  apiPost(`${BASE}/${postId}/comments`, { text, parentId });
export const deleteCommentApi = (id: string) => apiDelete(`/community/comments/${id}`);
export const getTrendingTagsApi = () => apiGet<{ tags: TrendingTag[] }>("/community/trending-tags");
