import React, { memo } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Arena } from '@ui/tokens/theme';
import { AthleteSearchResult } from '@features/groups/groupTypes';
import { positionLabel } from '@features/groups/utils/athleteLabels';
import { AthleteAvatar } from '@features/athletes/components/AthleteAvatar/AthleteAvatar';
import { InviteState } from './types';
import { styles } from './styles';

type Props = {
  athlete: AthleteSearchResult;
  inviteState: InviteState;
  onInvite: (athlete: AthleteSearchResult) => void;
};

function SearchResultRowComponent({ athlete, inviteState, onInvite }: Props) {
  return (
    <View style={styles.row}>
      <AthleteAvatar
        size="md"
        name={athlete.name}
        photoUrl={athlete.photoUrl}
        stickerPhotoUrl={athlete.stickerPhotoUrl}
        isPremium={athlete.isPremium}
      />
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>{athlete.name}</Text>
          {athlete.isFavorite ? <Ionicons name="star" size={13} color={Arena.warning} accessibilityLabel="Favorito do grupo" /> : null}
          {athlete.isPremium ? <View style={styles.premiumTag}><Text style={styles.premiumTagText}>Premium</Text></View> : null}
        </View>
        <View style={styles.meta}>
          <View style={styles.posTag}>
            <Text style={styles.posTagText}>{positionLabel(athlete.position)}</Text>
          </View>
          <Text style={styles.overall}>OVR {athlete.overall}</Text>
          <Text style={styles.email} numberOfLines={1}>{athlete.email}</Text>
        </View>
      </View>
      {inviteState === 'sending' ? (
        <View style={styles.inviteBtn}>
          <ActivityIndicator size="small" color={Arena.buttonLabelPrimary} />
        </View>
      ) : inviteState === 'sent' ? (
        <View style={[styles.inviteBtn, styles.inviteBtnSent]}>
          <Ionicons name="checkmark" size={14} color={Arena.success} />
          <Text style={[styles.inviteBtnText, styles.inviteBtnTextSent]}>Enviado</Text>
        </View>
      ) : inviteState === 'error' ? (
        <TouchableOpacity style={[styles.inviteBtn, styles.inviteBtnError]} onPress={() => onInvite(athlete)}>
          <Ionicons name="refresh-outline" size={14} color={Arena.error} />
          <Text style={[styles.inviteBtnText, styles.inviteBtnTextError]}>Tentar</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.inviteBtn} onPress={() => onInvite(athlete)}>
          <Ionicons name="person-add-outline" size={14} color={Arena.buttonLabelPrimary} />
          <Text style={styles.inviteBtnText}>Convidar</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export const SearchResultRow = memo(SearchResultRowComponent);
