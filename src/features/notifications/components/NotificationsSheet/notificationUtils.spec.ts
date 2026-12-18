import { Notification } from '@features/notifications/types';
import { isActionable, isActionableJoinRequest, isActionableSpotApplication, notificationHref } from './notificationUtils';

function make(partial: Partial<Notification>): Notification {
  return { id: 'n1', type: 'SYSTEM', title: 'x', body: 'b', referenceId: 'ref', read: false, createdAt: '2026-12-18T10:00:00Z', avatarInitials: 'XX', ...partial };
}

describe('notificationUtils', () => {
  it('detects actionable messages by kind', () => {
    expect(isActionableJoinRequest(make({ kind: 'JOIN_REQUEST', title: 'Outro título' }))).toBe(true);
    expect(isActionableSpotApplication(make({ kind: 'SPOT_APPLICATION' }))).toBe(true);
    expect(isActionable(make({ kind: 'JOIN_REQUEST', read: true }))).toBe(false);
  });

  it('still recognizes old messages by title', () => {
    expect(isActionableJoinRequest(make({ title: 'Pedido para entrar no grupo' }))).toBe(true);
    expect(isActionableSpotApplication(make({ title: 'Candidatura de avulso' }))).toBe(true);
    // Com kind, o título não decide.
    expect(isActionableJoinRequest(make({ kind: 'SPOT_APPLICATION', title: 'Pedido para entrar no grupo' }))).toBe(false);
  });

  it('maps links to routes', () => {
    expect(notificationHref({ screen: 'match', matchId: 'm1', groupId: 'g1', admin: true }))
      .toEqual({ pathname: '/matches/match-home', params: { matchId: 'm1', groupId: 'g1', isAdmin: '1' } });
    expect(notificationHref({ screen: 'groupFinance', groupId: 'g1', tab: 'review' }))
      .toEqual({ pathname: '/groups/group-finance', params: { groupId: 'g1', tab: 'review' } });
    expect(notificationHref({ screen: 'financial' })).toEqual({ pathname: '/financial', params: {} });
    expect(notificationHref(null)).toBeNull();
  });
});
