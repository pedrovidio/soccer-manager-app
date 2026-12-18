import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@ui/tokens/theme';
import { Notification, NotificationLink } from '@features/notifications/types';

export const INVITE_TYPES = ['MATCH_INVITE', 'GROUP_INVITE'];

/** Iguais ao NotificationKind do servidor (NotificationCatalog). */
export const NOTIFICATION_KIND = {
  JOIN_REQUEST: 'JOIN_REQUEST',
  SPOT_APPLICATION: 'SPOT_APPLICATION',
} as const;

/** Títulos das notificações gravadas antes do `kind` existir. */
const LEGACY_TITLE = {
  JOIN_REQUEST: 'Pedido para entrar no grupo',
  SPOT_APPLICATION: 'Candidatura de avulso',
} as const;

function isKind(item: Notification, kind: keyof typeof NOTIFICATION_KIND): boolean {
  return item.kind ? item.kind === NOTIFICATION_KIND[kind] : item.title === LEGACY_TITLE[kind];
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return 'agora';
  if (minutes < 60) return `${minutes}min`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

export function notificationIcon(item: Pick<Notification, 'type' | 'kind' | 'title'>): {
  name: keyof typeof Ionicons.glyphMap;
  color: string;
  bg: string;
} {
  if (isKind(item as Notification, 'JOIN_REQUEST') || isKind(item as Notification, 'SPOT_APPLICATION')) {
    return { name: 'person-add', color: Colors.warningDark, bg: Colors.warningLight };
  }
  switch (item.type) {
    case 'MATCH_INVITE':
      return { name: 'football', color: Colors.primary, bg: Colors.primaryLight };
    case 'GROUP_INVITE':
      return { name: 'people', color: Colors.primary, bg: Colors.primaryLight };
    case 'MATCH_INVITE_ACCEPTED':
    case 'INVITE_ACCEPTED':
      return { name: 'checkmark-circle', color: Colors.successDark, bg: Colors.successLight };
    case 'MATCH_INVITE_DECLINED':
    case 'INVITE_DECLINED':
      return { name: 'close-circle', color: Colors.errorDark, bg: Colors.errorLight };
    default:
      return { name: 'notifications', color: Colors.n500, bg: Colors.n100 };
  }
}

export function isActionableInvite(item: Notification) {
  return INVITE_TYPES.includes(item.type) && !!item.referenceId && !item.read;
}

/** Pedido para entrar no grupo pelo link: o admin aprova ou recusa na própria mensagem. */
export function isActionableJoinRequest(item: Notification) {
  return isKind(item, 'JOIN_REQUEST') && !!item.referenceId && !item.read;
}

export function isActionableSpotApplication(item: Notification) {
  return isKind(item, 'SPOT_APPLICATION') && !!item.referenceId && !item.read;
}

/** Tem botões de resposta (convite, pedido de entrada ou candidatura de avulso). */
export function isActionable(item: Notification) {
  return isActionableInvite(item) || isActionableJoinRequest(item) || isActionableSpotApplication(item);
}

/** Rota do expo-router para o destino da notificação (o service worker monta a mesma URL). */
export function notificationHref(link: NotificationLink | null | undefined) {
  if (!link) return null;
  switch (link.screen) {
    case 'match':
      return { pathname: '/matches/match-home', params: { matchId: link.matchId, groupId: link.groupId, isAdmin: link.admin ? '1' : '0' } };
    case 'group':
      return { pathname: '/groups/group-home', params: { groupId: link.groupId } };
    case 'groupFinance':
      return { pathname: '/groups/group-finance', params: { groupId: link.groupId, tab: link.tab ?? 'overview' } };
    case 'financial':
      return { pathname: '/financial', params: {} };
    default:
      return null;
  }
}
