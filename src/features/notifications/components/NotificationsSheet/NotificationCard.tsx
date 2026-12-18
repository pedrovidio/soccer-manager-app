import React, { memo, useCallback, useMemo } from 'react';
import { Animated, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NotificationActionProps } from './types';
import { isActionable, notificationIcon, relativeTime } from './notificationUtils';
import { NotificationItemActions } from './NotificationItemActions';
import { styles } from './styles';
import { useSwipeToDelete } from './useSwipeToDelete';

function NotificationCardComponent({
  item,
  onDelete,
  onMarkRead,
  onOpen,
  ...responders
}: NotificationActionProps) {
  const handleDelete = useCallback(() => onDelete(item.id), [item.id, onDelete]);
  const { translateX, panHandlers } = useSwipeToDelete(handleDelete);
  const icon = useMemo(() => notificationIcon(item), [item]);
  const hasActions = isActionable(item);

  const handlePress = useCallback(() => {
    // Mensagem com botões só sai da lista de ações quando é respondida.
    if (!item.read && !hasActions) onMarkRead(item.id);
    onOpen?.(item);
  }, [item, hasActions, onMarkRead, onOpen]);

  return (
    <Animated.View
      style={[styles.card, { transform: [{ translateX }] }, !item.read && styles.cardUnread]}
      {...panHandlers}
    >
      <View style={[styles.iconWrap, { backgroundColor: icon.bg }]}>
        <Ionicons name={icon.name} size={20} color={icon.color} />
      </View>

      <TouchableOpacity style={styles.cardContent} onPress={handlePress} activeOpacity={0.7}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.cardTime}>{relativeTime(item.createdAt)}</Text>
        </View>
        <Text style={styles.cardBody} numberOfLines={2}>{item.body}</Text>
        {item.link ? <Text style={styles.cardLink}>Toque para abrir</Text> : null}

        <NotificationItemActions item={item} {...responders} />
      </TouchableOpacity>

      {!item.read && <View style={styles.unreadDot} />}
    </Animated.View>
  );
}

export const NotificationCard = memo(NotificationCardComponent);
