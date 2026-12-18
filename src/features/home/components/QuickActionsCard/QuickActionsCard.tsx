import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Notification } from '@features/notifications/types';
import { Arena } from '@ui/tokens/theme';
import { isActionable, notificationIcon } from '@features/notifications/components/NotificationsSheet/notificationUtils';
import {
  NotificationItemActions,
  NotificationResponders,
} from '@features/notifications/components/NotificationsSheet/NotificationItemActions';
import { styles } from './QuickActionsCard.styles';

const MAX_ACTIONS = 3;

type QuickActionsCardProps = NotificationResponders & {
  notifications: Notification[];
  onViewAll: () => void;
};

/** "Resolver antes da bola rolar": as mensagens que pedem resposta, com os mesmos botões do sininho. */
export function QuickActionsCard({ notifications, onViewAll, ...responders }: QuickActionsCardProps) {
  const actions = notifications.filter(isActionable);
  const visibleActions = actions.slice(0, MAX_ACTIONS);

  if (visibleActions.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="flash-outline" size={16} color={Arena.neon} />
          <Text style={styles.title}>Resolver antes da bola rolar</Text>
        </View>
        {actions.length > MAX_ACTIONS && (
          <TouchableOpacity onPress={onViewAll} activeOpacity={0.7}>
            <Text style={styles.viewAll}>Ver todas</Text>
          </TouchableOpacity>
        )}
      </View>

      {visibleActions.map((item) => {
        const icon = notificationIcon(item);
        return (
          <View key={item.id} style={styles.item}>
            <View style={[styles.iconWrap, { backgroundColor: icon.bg }]}>
              <Ionicons name={icon.name} size={17} color={icon.color} />
            </View>
            <View style={styles.itemBody}>
              <Text style={styles.itemTitle} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.itemText} numberOfLines={2}>{item.body}</Text>
              <NotificationItemActions item={item} {...responders} />
            </View>
          </View>
        );
      })}
    </View>
  );
}
