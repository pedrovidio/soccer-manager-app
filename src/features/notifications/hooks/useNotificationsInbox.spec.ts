import { QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@lib/queryKeys';
import { Notification, NotificationsMeta } from '../types';
import { seedNotificationsInbox, updateNotificationsMeta } from './useNotificationsInbox';

jest.mock('@features/athletes/services/athleteApi', () => ({ athleteApi: {} }));

const note = (id: string, read: boolean): Notification =>
  ({ id, type: 'SYSTEM', title: 't', body: 'b', referenceId: undefined, read, createdAt: '2026-12-18T10:00:00Z', avatarInitials: 'TT' });

describe('notifications inbox cache', () => {
  it('keeps unread messages that were not loaded out of the list but in the counter', () => {
    const qc = new QueryClient();
    seedNotificationsInbox(qc, 'a1', { notifications: [note('1', false), note('2', true)], unreadCount: 5, hasMore: true, page: 1 });

    expect(qc.getQueryData(queryKeys.notifications('a1'))).toHaveLength(2);
    expect(qc.getQueryData<NotificationsMeta>(queryKeys.notificationsMeta('a1'))).toEqual({ unreadNotLoaded: 4, hasMore: true, nextPage: 2 });

    updateNotificationsMeta(qc, 'a1', { unreadNotLoaded: 0 });
    expect(qc.getQueryData<NotificationsMeta>(queryKeys.notificationsMeta('a1'))).toEqual({ unreadNotLoaded: 0, hasMore: true, nextPage: 2 });
  });
});
