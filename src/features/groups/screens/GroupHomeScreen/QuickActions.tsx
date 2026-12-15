import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Arena } from '@ui/tokens/theme';
import { styles } from './styles';
import { CoachTarget } from '@features/onboarding/CoachTarget';

type Props = {
  isAdmin: boolean;
  onInvite: () => void;
  onCreateMatch: () => void;
  onFinance: () => void;
  showFinance?: boolean;
};

function QuickActionsComponent({ isAdmin, onInvite, onCreateMatch, onFinance, showFinance = true }: Props) {
  if (!isAdmin) return null;

  return (
    <CoachTarget id="gh-quick">
    <View style={styles.actionsRow}>
      <CoachTarget id="gh-invite"><QuickAction icon="person-add-outline" label="Convidar" onPress={onInvite} /></CoachTarget>
      <CoachTarget id="gh-match"><QuickAction icon="football-outline" label="Nova partida" onPress={onCreateMatch} /></CoachTarget>
      {showFinance ? <View><QuickAction icon="wallet-outline" label="Financeiro" onPress={onFinance} /></View> : null}
    </View>
    </CoachTarget>
  );
}

function QuickAction({ icon, label, onPress }: { icon: any; label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.quickAction} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.quickActionIcon}>
        <Ionicons name={icon} size={20} color={Arena.neon} />
      </View>
      <Text style={styles.quickActionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

export const QuickActions = memo(QuickActionsComponent);
