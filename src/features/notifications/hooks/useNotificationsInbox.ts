import { useCallback, useMemo } from 'react';
import { QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { athleteApi } from '@features/athletes/services/athleteApi';
import { queryKeys } from '@lib/queryKeys';
import { Notification, NotificationsMeta, NotificationsPage } from '../types';

const EMPTY_META: NotificationsMeta = { unreadNotLoaded: 0, hasMore: false, nextPage: 2 };

const countUnread = (list: Notification[]) => list.filter((n) => !n.read).length;

/** Guarda a primeira página vinda do /home (ou de uma recarga) no cache da caixa de mensagens. */
export function seedNotificationsInbox(qc: QueryClient, athleteId: string, page: NotificationsPage) {
  qc.setQueryData(queryKeys.notifications(athleteId), page.notifications);
  qc.setQueryData<NotificationsMeta>(queryKeys.notificationsMeta(athleteId), {
    unreadNotLoaded: Math.max(0, page.unreadCount - countUnread(page.notifications)),
    hasMore: page.hasMore,
    nextPage: page.page + 1,
  });
}

/** Ajusta o que o app sabe das mensagens não carregadas (marcar todas como lidas, apagar todas). */
export function updateNotificationsMeta(qc: QueryClient, athleteId: string, patch: Partial<NotificationsMeta>) {
  qc.setQueryData<NotificationsMeta>(queryKeys.notificationsMeta(athleteId), (prev) => ({ ...(prev ?? EMPTY_META), ...patch }));
}

/**
 * Caixa de mensagens do sininho: a lista vem do cache (alimentado pelo /home, pelo tempo real e
 * pelas ações), o contador soma as não lidas que ainda não foram carregadas.
 */
export function useNotificationsInbox(athleteId: string) {
  const qc = useQueryClient();
  // Só lê o cache: quem busca é o /home (useHomeDashboard) e o "carregar mais".
  const list = useQuery<Notification[]>({
    queryKey: queryKeys.notifications(athleteId),
    queryFn: () => qc.getQueryData<Notification[]>(queryKeys.notifications(athleteId)) ?? [],
    enabled: false,
  });
  const meta = useQuery<NotificationsMeta>({
    queryKey: queryKeys.notificationsMeta(athleteId),
    queryFn: () => qc.getQueryData<NotificationsMeta>(queryKeys.notificationsMeta(athleteId)) ?? EMPTY_META,
    enabled: false,
  });

  const notifications = useMemo(() => list.data ?? [], [list.data]);
  const info = meta.data ?? EMPTY_META;
  const unreadCount = countUnread(notifications) + info.unreadNotLoaded;

  const loadMore = useMutation({
    mutationFn: () => athleteApi.notificationsPage(athleteId, info.nextPage),
    onSuccess: (page) => {
      const current = qc.getQueryData<Notification[]>(queryKeys.notifications(athleteId)) ?? [];
      const known = new Set(current.map((n) => n.id));
      const added = page.notifications.filter((n) => !known.has(n.id));
      qc.setQueryData(queryKeys.notifications(athleteId), [...current, ...added]);
      updateNotificationsMeta(qc, athleteId, {
        // As não lidas que chegaram agora passam a contar pela lista.
        unreadNotLoaded: Math.max(0, info.unreadNotLoaded - countUnread(added)),
        hasMore: page.hasMore,
        nextPage: page.page + 1,
      });
    },
  });

  return {
    notifications,
    unreadCount,
    hasMore: info.hasMore,
    loadMore: useCallback(() => { if (!loadMore.isPending) loadMore.mutate(); }, [loadMore]),
    loadingMore: loadMore.isPending,
  };
}
