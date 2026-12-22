import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from './api';
import * as milestones from './milestones';

export function useCreateInvite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createInvite,
    onSuccess: (_d, vars) => qc.invalidateQueries({ queryKey: ['pending-invites', vars.inviterId] }),
  });
}

export function usePendingInvites(userId: string | undefined) {
  return useQuery({
    queryKey: ['pending-invites', userId],
    queryFn: () => api.listMyPendingInvites(userId!),
    enabled: Boolean(userId),
  });
}

export function useResendInvite() {
  return useMutation({ mutationFn: api.resendInvite });
}

export function useAcceptInvite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => api.acceptInvite(token),
    onSuccess: () => {
      // Both fires may have just lit — refresh challenges, streak, and the
      // partner-status read that Home's partner card depends on.
      qc.invalidateQueries({ queryKey: ['my-challenge'] });
      qc.invalidateQueries({ queryKey: ['partner-status'] });
      qc.invalidateQueries({ queryKey: ['pending-invites'] });
    },
  });
}

export function usePartnerStatus(userId: string | undefined) {
  return useQuery({
    queryKey: ['partner-status', userId],
    queryFn: () => api.getPartnerStatus(userId!),
    enabled: Boolean(userId),
  });
}

export function useReportContent() {
  return useMutation({ mutationFn: api.reportContent });
}

// ---- Community milestones ----

export function useCityFeed() {
  return useQuery({
    queryKey: ['city-feed'],
    queryFn: () => milestones.getCityFeed(),
  });
}

// Which milestone prompts this user has already answered for a challenge, so
// the prompt can stay quiet about ones they've seen.
export function useDecidedMilestones(userId: string | undefined, userChallengeId: string | null) {
  return useQuery({
    queryKey: ['decided-milestones', userId, userChallengeId],
    queryFn: () => milestones.getDecidedMilestoneKinds(userId!, userChallengeId),
    enabled: Boolean(userId),
  });
}

export function useRecordMilestoneDecision() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: milestones.recordMilestoneDecision,
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ['decided-milestones', vars.userId] });
      qc.invalidateQueries({ queryKey: ['city-feed'] });
    },
  });
}

export function useToggleMilestoneReaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: milestones.toggleMilestoneReaction,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['city-feed'] }),
  });
}
