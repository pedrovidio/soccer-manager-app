/** Para onde o app leva quem toca na notificação (igual ao NotificationLink do servidor). */
export type NotificationLink =
  | { screen: 'match'; matchId: string; groupId: string; admin: boolean }
  | { screen: 'group'; groupId: string }
  | { screen: 'groupFinance'; groupId: string; tab?: 'overview' | 'review' }
  | { screen: 'financial' };

export interface Notification {
  id: string;
  type: string;
  /** Notificações com botões: JOIN_REQUEST, SPOT_APPLICATION (as antigas não têm). */
  kind?: string | null;
  title: string;
  body: string;
  referenceId: string | undefined;
  link?: NotificationLink | null;
  read: boolean;       // normalizado de isRead pelo athleteApi
  createdAt: string;
  avatarInitials: string; // derivado do title pelo athleteApi
}

/**
 * O que o app sabe além das mensagens carregadas (o servidor manda de 10 em 10).
 * `unreadNotLoaded` são as não lidas que ainda não estão na lista: o contador do
 * sininho soma essas com as não lidas carregadas.
 */
export interface NotificationsMeta {
  unreadNotLoaded: number;
  hasMore: boolean;
  nextPage: number;
}

export interface NotificationsPage {
  notifications: Notification[];
  unreadCount: number;
  hasMore: boolean;
  page: number;
}
