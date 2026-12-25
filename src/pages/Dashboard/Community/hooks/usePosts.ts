import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { fail } from "../../Events/components/eventShared";
import * as api from "../apis/postsApi";

export const useFeed = (tab: string, tag: string) =>
  useInfiniteQuery({
    queryKey: ["community-feed", tab, tag],
    queryFn: ({ pageParam }) => api.getFeedApi(tab, tag, pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) => last.next,
  });

export const useTrendingTags = () => useQuery({ queryKey: ["community-tags"], queryFn: api.getTrendingTagsApi });

export const useRefreshFeed = () => {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ["community-feed"] });
    qc.invalidateQueries({ queryKey: ["community-tags"] });
  };
};

export const useCreatePost = () => {
  const refresh = useRefreshFeed();
  return useMutation({ mutationFn: api.createPostApi, onSuccess: refresh, onError: fail });
};

export const usePostActions = (id: string) => {
  const refresh = useRefreshFeed();
  const options = { onSuccess: refresh, onError: fail };
  return {
    like: useMutation({ mutationFn: () => api.postActionApi(id, "like"), ...options }),
    save: useMutation({ mutationFn: () => api.postActionApi(id, "save"), ...options }),
    report: useMutation({ mutationFn: () => api.postActionApi(id, "report"), onSuccess: () => toast.success("Post reported"), onError: fail }),
    edit: useMutation({ mutationFn: (text: string) => api.editPostApi(id, text), ...options }),
    remove: useMutation({ mutationFn: () => api.deletePostApi(id), ...options }),
    solve: useMutation({ mutationFn: (commentId: string | null) => api.solvePostApi(id, commentId), ...options }),
  };
};

export const useComments = (postId: string) => {
  const qc = useQueryClient();
  const refresh = useRefreshFeed();
  const key = ["community-comments", postId];
  const options = {
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key });
      refresh();
    },
    onError: fail,
  };
  return {
    list: useQuery({ queryKey: key, queryFn: () => api.getCommentsApi(postId) }),
    add: useMutation({ mutationFn: (v: { text: string; parentId?: string }) => api.addCommentApi(postId, v.text, v.parentId), ...options }),
    remove: useMutation({ mutationFn: api.deleteCommentApi, ...options }),
  };
};
