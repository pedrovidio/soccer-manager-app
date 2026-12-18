import React, { useCallback, useMemo } from 'react';
import { Modal, StatusBar, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '@ui/tokens/theme';
import { Notification } from '@features/notifications/types';
import { EmptyNotifications } from './EmptyNotifications';
import { MarkAllReadButton } from './MarkAllReadButton';
import { NotificationsHeader } from './NotificationsHeader';
import { NotificationsList } from './NotificationsList';
import { notificationHref } from './notificationUtils';
import { styles } from './styles';
import { NotificationsSheetProps } from './types';
import { WebPushBanner } from './WebPushBanner';

export function NotificationsSheet({
  visible,
  notifications,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onDelete,
  onDeleteAll,
  hasMore,
  loadingMore,
  onLoadMore,
  ...responders
}: NotificationsSheetProps) {
  const router = useRouter();
  const hasNotifications = notifications.length > 0;
  const hasUnread = useMemo(() => notifications.some((notification) => !notification.read), [notifications]);

  const openNotification = useCallback((item: Notification) => {
    const href = notificationHref(item.link);
    if (!href) return;
    onClose();
    router.push(href as any);
  }, [onClose, router]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <StatusBar backgroundColor={Colors.n900} barStyle="light-content" />
      <SafeAreaView style={styles.screen}>
        <NotificationsHeader
          hasNotifications={hasNotifications}
          onClose={onClose}
          onDeleteAll={onDeleteAll}
        />

        <WebPushBanner visible={visible} />

        {hasNotifications && <Text style={styles.hint}>← Deslize para remover</Text>}

        {hasNotifications ? (
          <NotificationsList
            notifications={notifications}
            onDelete={onDelete}
            onMarkRead={onMarkRead}
            onOpen={openNotification}
            hasMore={hasMore}
            loadingMore={loadingMore}
            onLoadMore={onLoadMore}
            {...responders}
          />
        ) : (
          <EmptyNotifications />
        )}

        {hasUnread && <MarkAllReadButton onPress={onMarkAllRead} />}
      </SafeAreaView>
    </Modal>
  );
}
