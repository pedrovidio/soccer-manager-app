import React, { memo, useCallback } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { Notification } from '@features/notifications/types';
import { Arena } from '@ui/tokens/theme';
import { NotificationCard } from './NotificationCard';
import { NotificationActionProps } from './types';
import { styles } from './styles';

type NotificationsListProps = Omit<NotificationActionProps, 'item'> & {
  notifications: Notification[];
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
};

function NotificationsListComponent({ notifications, hasMore, loadingMore, onLoadMore, ...actions }: NotificationsListProps) {
  const renderItem = useCallback(({ item }: { item: Notification }) => (
    <NotificationCard item={item} {...actions} />
  ), [actions]);

  const renderSeparator = useCallback(() => <View style={styles.separator} />, []);

  const footer = hasMore && onLoadMore ? (
    <TouchableOpacity style={styles.loadMore} onPress={onLoadMore} disabled={loadingMore} accessibilityRole="button">
      {loadingMore ? <ActivityIndicator size="small" color={Arena.neon} /> : <Text style={styles.loadMoreText}>Carregar mais</Text>}
    </TouchableOpacity>
  ) : null;

  return (
    <FlatList
      data={notifications}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      ItemSeparatorComponent={renderSeparator}
      renderItem={renderItem}
      ListFooterComponent={footer}
    />
  );
}

export const NotificationsList = memo(NotificationsListComponent);
