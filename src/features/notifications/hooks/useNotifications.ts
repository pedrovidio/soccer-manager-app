import { useCallback } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { athleteApi } from '@features/athletes/services/athleteApi';
import { matchApi } from '@features/matchmaking/services/matchApi';
import { groupApi } from '@features/groups/services/groupApi';
import { queryKeys } from '@lib/queryKeys';
import { Notification } from '../types';
import { updateNotificationsMeta } from './useNotificationsInbox';

export function useNotificationActions(athleteId: string, onOpenMatch?: () => void) {
  const qc = useQueryClient();
  const key = queryKeys.notifications(athleteId);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: queryKeys.home(athleteId) });
    qc.invalidateQueries({ queryKey: key });
  };

  const setLocal = (updater: (prev: Notification[]) => Notification[]) =>
    qc.setQueryData<Notification[]>(key, (prev) => updater(prev ?? []));

  const markAsRead = useMutation({
    mutationFn: (id: string) => athleteApi.markNotificationRead(athleteId, id),
    onMutate: (id) => setLocal((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n))),
    onError: invalidate,
  });

  const markAllAsRead = useMutation({
    mutationFn: () => athleteApi.markAllNotificationsRead(athleteId),
    onMutate: () => {
      setLocal((prev) => prev.map((n) => ({ ...n, read: true })));
      updateNotificationsMeta(qc, athleteId, { unreadNotLoaded: 0 });
    },
    onError: invalidate,
  });

  const deleteOne = useMutation({
    mutationFn: (id: string) => athleteApi.deleteNotification(athleteId, id),
    onMutate: (id) => setLocal((prev) => prev.filter((n) => n.id !== id)),
    onError: invalidate,
  });

  const deleteAll = useMutation({
    mutationFn: () => athleteApi.deleteAllNotifications(athleteId),
    onMutate: () => {
      setLocal(() => []);
      updateNotificationsMeta(qc, athleteId, { unreadNotLoaded: 0, hasMore: false, nextPage: 2 });
    },
    onError: invalidate,
  });

  const respondInvite = useMutation({
    mutationFn: ({ inviteId, accept, notificationId }: { inviteId: string; notificationId: string; accept: boolean }) => {
      // determina o tipo pelo id da notificação no cache local
      const notif = (qc.getQueryData<Notification[]>(key) ?? []).find((n) => n.id === notificationId);
      return notif?.type === 'GROUP_INVITE'
        ? groupApi.respondGroupInvite(inviteId, athleteId, accept)
        : matchApi.respondInvite(inviteId, athleteId, accept);
    },
    onSuccess: (data: any, { notificationId, inviteId, accept }) => {
      setLocal((prev) => prev.filter((n) => n.id !== notificationId && n.referenceId !== inviteId));
      if (accept && data?.matchId) {
        const waitlisted = data.status === 'WAITLISTED';
        Alert.alert(
          waitlisted ? 'Na lista de espera' : 'Presenca confirmada',
          waitlisted ? 'O jogo esta cheio. Voce entra se abrir uma vaga.' : 'Voce esta no jogo. Ele aparece em Proximas na tela inicial.',
          [
            { text: 'OK', style: 'cancel' },
            {
              text: 'Ver jogo',
              onPress: () => {
                onOpenMatch?.();
                router.push({ pathname: '/matches/match-home', params: { matchId: data.matchId, groupId: data.groupId, isAdmin: '0' } } as any);
              },
            },
          ],
        );
      }
      athleteApi.deleteNotification(athleteId, notificationId).catch(() => null);
      qc.invalidateQueries({ queryKey: queryKeys.home(athleteId) });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard(athleteId) });
      qc.invalidateQueries({ queryKey: queryKeys.invites(athleteId) });
      qc.invalidateQueries({ queryKey: queryKeys.groups(athleteId) });
      qc.invalidateQueries({ queryKey: queryKeys.groupHomes() });
      qc.invalidateQueries({ queryKey: ['match-detail'] });
    },
    onError: (error: any) => {
      invalidate();
      Alert.alert('Nao foi possivel responder', error?.response?.data?.error ?? 'Tente de novo em instantes.');
    },
  });

  const respondSpotApplication = useMutation({
    mutationFn: ({ applicationId, accept }: { applicationId: string; accept: boolean }) =>
      matchApi.respondSpotApplication(applicationId, accept),
    onSuccess: (_data, { applicationId }) => {
      const relatedNotificationIds = (qc.getQueryData<Notification[]>(key) ?? [])
        .filter((n) => n.referenceId === applicationId)
        .map((n) => n.id);

      setLocal((prev) => prev.filter((n) => n.referenceId !== applicationId));
      relatedNotificationIds.forEach((notificationId) => {
        athleteApi.deleteNotification(athleteId, notificationId).catch(() => null);
      });
      qc.invalidateQueries({ queryKey: queryKeys.home(athleteId) });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard(athleteId) });
      qc.invalidateQueries({ queryKey: ['spot-applications'] });
      qc.invalidateQueries({ queryKey: ['match-detail'] });
    },
    onError: invalidate,
  });

  return {
    markAsRead: useCallback((id: string) => markAsRead.mutate(id), [markAsRead]),
    markAllAsRead: useCallback(() => markAllAsRead.mutate(), [markAllAsRead]),
    deleteOne: useCallback((id: string) => deleteOne.mutate(id), [deleteOne]),
    deleteAll: useCallback(() => deleteAll.mutate(), [deleteAll]),
    respondInvite: useCallback(
      (notificationId: string, inviteId: string, accept: boolean) =>
        respondInvite.mutate({ notificationId, inviteId, accept }),
      [respondInvite],
    ),
    respondSpotApplication: useCallback(
      (applicationId: string, accept: boolean) =>
        respondSpotApplication.mutate({ applicationId, accept }),
      [respondSpotApplication],
    ),
    respondInvitePending: respondInvite.isPending,
    respondSpotApplicationPending: respondSpotApplication.isPending,
  };
}
