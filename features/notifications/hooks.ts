import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from './api';

export function useNotificationPreferences(userId: string | undefined) {
  return useQuery({
    queryKey: ['notification-prefs', userId],
    queryFn: () => api.getPreferences(userId!),
    enabled: Boolean(userId),
  });
}

export function useUpdateNotificationPreferences() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, patch }: { userId: string; patch: Partial<Awaited<ReturnType<typeof api.getPreferences>>> }) =>
      api.updatePreferences(userId, patch),
    onSuccess: (_d, vars) => qc.invalidateQueries({ queryKey: ['notification-prefs', vars.userId] }),
  });
}
