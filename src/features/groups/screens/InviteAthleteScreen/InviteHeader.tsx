import React, { memo, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BackButton } from '@ui/composites/BackButton';
import { Arena } from '@ui/tokens/theme';
import { InviteLinkSheet } from '@features/groups/inviteLink/InviteLinkSheet';
import { styles } from './styles';
import { CoachTarget } from '@features/onboarding/CoachTarget';

function InviteHeaderComponent({ groupId, groupName, hideShare = false }: { groupId?: string; groupName?: string; hideShare?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.header}>
      <CoachTarget id="inv-back"><BackButton /></CoachTarget>
      <View style={styles.headerBody}>
        <Text style={styles.headerTitle}>Convidar atleta</Text>
        {groupName ? <Text style={styles.headerSub} numberOfLines={1}>{groupName}</Text> : null}
      </View>
      {groupId && !hideShare ? (
        <>
          <CoachTarget id="inv-share">
          <TouchableOpacity
            style={styles.linkBtn}
            onPress={() => setOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Convidar por link (WhatsApp)"
          >
            <Ionicons name="share-social-outline" size={20} color={Arena.text} />
          </TouchableOpacity>
          </CoachTarget>
          <InviteLinkSheet groupId={groupId} groupName={groupName ?? 'grupo'} visible={open} onClose={() => setOpen(false)} />
        </>
      ) : null}
    </View>
  );
}

export const InviteHeader = memo(InviteHeaderComponent);
