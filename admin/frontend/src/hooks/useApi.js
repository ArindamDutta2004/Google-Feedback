import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { adminApi, tagApi, uploadApi } from '../api';

export function useAdminSession(adminAccessKey) {
  return useQuery({
    queryKey: ['admin-session', adminAccessKey],
    queryFn: () => adminApi.getSession(adminAccessKey),
    retry: false,
    refetchInterval: 15000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });
}

export function useAdminFeedbacks(adminAccessKey, params) {
  return useQuery({
    queryKey: ['admin-feedbacks', adminAccessKey, params],
    queryFn: () => adminApi.getFeedbacks(adminAccessKey, params),
    retry: false,
    placeholderData: (previousData) => previousData,
    refetchInterval: 3000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    staleTime: 1000,
  });
}

export function useAdminUpdateFeedback(adminAccessKey) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => adminApi.updateFeedback(adminAccessKey, id, data),
    onSuccess: (response) => {
      const updatedFeedback = response?.data;
      if (updatedFeedback) {
        queryClient.setQueriesData({ queryKey: ['admin-feedbacks'] }, (old) => {
          if (!old?.data) return old;
          return {
            ...old,
            data: old.data.map((feedback) => (feedback.id === updatedFeedback.id ? updatedFeedback : feedback)),
          };
        });
      }
      queryClient.invalidateQueries({ queryKey: ['admin-feedbacks'] });
      queryClient.invalidateQueries({ queryKey: ['admin-session'] });
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      toast.success('Feedback updated.');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update feedback');
    },
  });
}

export function useAdminDeleteFeedback(adminAccessKey) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => adminApi.deleteFeedback(adminAccessKey, id),
    onSuccess: (_response, id) => {
      queryClient.setQueriesData({ queryKey: ['admin-feedbacks'] }, (old) => {
        if (!old?.data) return old;
        return {
          ...old,
          data: old.data.filter((feedback) => feedback.id !== id),
          stats: old.stats
            ? {
                ...old.stats,
                totalFeedbacks: Math.max((old.stats.totalFeedbacks || 1) - 1, 0),
                filteredFeedbacks: Math.max((old.stats.filteredFeedbacks || 1) - 1, 0),
                visibleFeedbacks: Math.max((old.stats.visibleFeedbacks || 1) - 1, 0),
              }
            : old.stats,
        };
      });
      queryClient.invalidateQueries({ queryKey: ['admin-feedbacks'] });
      queryClient.invalidateQueries({ queryKey: ['admin-session'] });
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      toast.success('Feedback deleted.');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete feedback');
    },
  });
}

export function useAdminDeleteAttachment(adminAccessKey) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => adminApi.deleteAttachment(adminAccessKey, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-feedbacks'] });
      toast.success('Attachment deleted.');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete attachment');
    },
  });
}

export function useUploadFiles(adminAccessKey) {
  return useMutation({
    mutationFn: ({ files, onProgress }) => uploadApi.upload(adminAccessKey, files, onProgress),
    onError: (error) => {
      toast.error(error.message || 'Failed to upload files');
    },
  });
}

export function useTags(adminAccessKey) {
  return useQuery({
    queryKey: ['tags', adminAccessKey],
    queryFn: () => tagApi.getAll(adminAccessKey),
    staleTime: 1000 * 60 * 10,
  });
}
