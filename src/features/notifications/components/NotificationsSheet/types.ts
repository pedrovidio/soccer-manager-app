import { Notification } from '@features/notifications/types';
import { NotificationResponders } from './NotificationItemActions';

export type NotificationActionProps = NotificationResponders & {
  item: Notification;
  onDelete: (id: string) => void;
  onMarkRead: (id: string) => void;
  /** Toque na mensagem: leva para a tela do `link`, se houver. */
  onOpen?: (item: Notification) => void;
};

export type NotificationsSheetProps = NotificationResponders & {
  visible: boolean;
  notifications: Notification[];
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDelete: (id: string) => void;
  onDeleteAll: () => void;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
};
