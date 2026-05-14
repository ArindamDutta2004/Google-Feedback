import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { feedbackApi, uploadApi, tagApi } from '../api';
import { useAppStore } from '../store/useAppStore';
import toast from 'react-hot-toast';

// ===== Feedback Hooks =====

export function useFeedbacks() {
  const { sortBy, filterRating, filterTag, searchQuery, sessionId } = useAppStore();

  return useInfiniteQuery({
    queryKey: ['feedbacks', sortBy, filterRating, filterTag, searchQuery, sessionId],
    queryFn: ({ pageParam = 1 }) =>
      feedbackApi.getAll({
        page: pageParam,
        limit: 10,
        sort: sortBy,
        rating: filterRating,
        tag: filterTag,
        search: searchQuery || undefined,
        sessionId,
      }),
    getNextPageParam: (lastPage) => (lastPage.pagination.hasMore ? lastPage.pagination.page + 1 : undefined),
    initialPageParam: 1,
    refetchInterval: 10000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });
}

export function useCreateFeedback() {
  const queryClient = useQueryClient();
  const closeSubmitModal = useAppStore((s) => s.closeSubmitModal);

  return useMutation({
    mutationFn: (data) => feedbackApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedbacks'] });
      closeSubmitModal();
      toast.success('Feedback submitted successfully.');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to submit feedback');
    },
  });
}

export function useToggleHelpful() {
  const queryClient = useQueryClient();
  const sessionId = useAppStore((s) => s.sessionId);

  return useMutation({
    mutationFn: (feedbackId) => feedbackApi.toggleHelpful(feedbackId, sessionId),
    onMutate: async (feedbackId) => {
      await queryClient.cancelQueries({ queryKey: ['feedbacks'] });

      const previousData = queryClient.getQueriesData({ queryKey: ['feedbacks'] });

      queryClient.setQueriesData({ queryKey: ['feedbacks'] }, (old) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            data: page.data.map((fb) =>
              fb.id === feedbackId
                ? {
                    ...fb,
                    helpfulCount: fb._hasReacted ? fb.helpfulCount - 1 : fb.helpfulCount + 1,
                    _hasReacted: !fb._hasReacted,
                  }
                : fb,
            ),
          })),
        };
      });

      return { previousData };
    },
    onError: (_err, _feedbackId, context) => {
      context?.previousData?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
      toast.error('Failed to update reaction');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['feedbacks'] });
    },
  });
}

// ===== Upload Hook =====

export function useUploadFiles() {
  return useMutation({
    mutationFn: ({ files, onProgress }) => uploadApi.upload(files, onProgress),
    onError: (error) => {
      toast.error(error.message || 'Failed to upload files');
    },
  });
}

// ===== Tags Hook =====

export function useTags() {
  return useQuery({
    queryKey: ['tags'],
    queryFn: () => tagApi.getAll(),
    staleTime: 1000 * 60 * 10,
  });
}
