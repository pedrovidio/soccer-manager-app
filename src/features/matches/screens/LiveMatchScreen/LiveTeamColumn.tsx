import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { AthleteAvatar } from '@features/athletes/components/AthleteAvatar/AthleteAvatar';
import type { LiveMatchPlayer, LiveMatchTeam } from '../../types';
import { styles } from './styles';

type LivePlayerCardProps = {
  player: LiveMatchPlayer;
  enabled: boolean;
  disabled: boolean;
  teamType: LiveMatchTeam;
  onAddGoal: (athleteId: string, team: LiveMatchTeam) => void;
  onAddOwnGoal: (athleteId: string, team: LiveMatchTeam) => void;
};

const LivePlayerCard = memo(function LivePlayerCard({
  player,
  enabled,
  disabled,
  teamType,
  onAddGoal,
  onAddOwnGoal,
}: LivePlayerCardProps) {
  const content = (
    <View style={styles.playerInfo}>
      <AthleteAvatar
        size="md"
        name={player.name}
        photoUrl={player.photoUrl}
        stickerPhotoUrl={player.stickerPhotoUrl}
        isPremium={player.isPremium}
        overall={player.overall}
      />
      <Text numberOfLines={2} style={styles.playerName}>{player.name}</Text>
    </View>
  );

  if (!enabled) {
    return <View style={styles.playerCard}>{content}</View>;
  }

  return (
    <View style={[styles.playerCard, styles.playerCardInteractive, disabled ? styles.playerCardDisabled : null]}>
      <TouchableOpacity
        activeOpacity={0.72}
        disabled={disabled}
        onPress={() => onAddGoal(player.id, teamType)}
        style={[styles.goalActionButton, styles.goalForButton]}
      >
        <Text style={styles.goalForText}>+</Text>
      </TouchableOpacity>
      {content}
      <TouchableOpacity
        activeOpacity={0.72}
        disabled={disabled}
        onPress={() => onAddOwnGoal(player.id, teamType)}
        style={[styles.goalActionButton, styles.ownGoalButton]}
      >
        <Text style={styles.ownGoalText}>GC</Text>
      </TouchableOpacity>
    </View>
  );
});

type TeamColumnProps = {
  players: LiveMatchPlayer[];
  teamName: string;
  teamType: LiveMatchTeam;
  canRegisterGoal: boolean;
  isSubmitting: boolean;
  onAddGoal: (athleteId: string, team: LiveMatchTeam) => void;
  onAddOwnGoal: (athleteId: string, team: LiveMatchTeam) => void;
};

export const LiveTeamColumn = memo(function LiveTeamColumn({
  players,
  teamName,
  teamType,
  canRegisterGoal,
  isSubmitting,
  onAddGoal,
  onAddOwnGoal,
}: TeamColumnProps) {
  return (
    <View style={styles.teamColumn}>
      <View style={[styles.teamHeading, teamType === 'HOME' ? styles.homeHeading : styles.awayHeading]}>
        <Text
          style={[styles.teamHeadingText, teamType === 'AWAY' ? styles.awayHeadingText : null]}
          numberOfLines={1}
        >
          {teamName}
        </Text>
      </View>
      {players.length === 0 ? (
        <View style={styles.emptyLineup}>
          <Text style={styles.emptyLineupText}>Sem jogadores</Text>
        </View>
      ) : (
        players.map((player) => (
          <LivePlayerCard
            key={player.id}
            player={player}
            enabled={canRegisterGoal}
            disabled={isSubmitting}
            teamType={teamType}
            onAddGoal={onAddGoal}
            onAddOwnGoal={onAddOwnGoal}
          />
        ))
      )}
    </View>
  );
});
