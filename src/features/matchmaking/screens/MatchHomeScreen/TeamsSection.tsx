import React, { memo } from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Arena } from '@ui/tokens/theme';
import { posLabel } from '@features/matchmaking/utils/formatters';
import { appKeeperIds, hiredKeeperSides } from '@features/matchmaking/utils/teamDraw';
import { s } from '../MatchHomeScreen.styles';
import { teamNameFallback } from './options';
import { MatchHomeController } from './types';

type TeamsSectionProps = {
  controller: MatchHomeController;
};

function TeamsSectionComponent({ controller }: TeamsSectionProps) {
  const { athleteId, data, goToDrawTeams, summary } = controller;
  if (!summary?.hasVisibleTeamComposition) return null;

  // Times que jogam com goleiro contratado (fora do app).
  const teams = summary.visibleTeamComposition.teams;
  const appGoalkeepers = data?.appGoalkeepers ?? 2;
  const keepers = appKeeperIds(teams.flatMap((team) => team.athletes.map((a) => ({ id: a.id, name: a.name, position: a.position, overall: a.overall }))), appGoalkeepers);
  const hiredSides = teams.length === 2
    ? hiredKeeperSides({ home: teams[0]!.athletes.map((a) => a.id), away: teams[1]!.athletes.map((a) => a.id) }, keepers, appGoalkeepers)
    : [];

  return (
    <View style={s.section}>
      <Text style={s.sectionTitle}>Escalacoes</Text>
      <FlatList
        data={summary.visibleTeamComposition.teams}
        keyExtractor={(team) => String(team.teamNumber)}
        scrollEnabled={false}
        contentContainerStyle={s.teamsWrap}
        renderItem={({ item: team, index }) => {
          const hiredKeeper = hiredSides.includes(index === 0 ? 'home' : 'away');
          const isMyTeam = team.athletes.some((athlete) => athlete.id === athleteId);

          return (
            <View style={[s.teamBox, isMyTeam && s.myTeamBox]}>
              <Text style={[s.teamTitle, isMyTeam && s.myTeamTitle]}>
                {team.name ?? teamNameFallback(team.teamNumber)} - OVR {team.averageOverall}{isMyTeam ? ' - seu time' : ''}
              </Text>
              {hiredKeeper && <Text style={s.hiredKeeperLine}>Goleiro contratado (fora do app)</Text>}
              <FlatList
                data={team.athletes}
                keyExtractor={(athlete) => athlete.id}
                scrollEnabled={false}
                renderItem={({ item: athlete }) => (
                  <Text style={[s.teamAthlete, athlete.id === athleteId && s.myTeamTitle]}>
                    {athlete.name}{athlete.id === athleteId ? ' (voce)' : ''} - {posLabel(athlete.position)} - {athlete.overall}
                  </Text>
                )}
              />
            </View>
          );
        }}
      />
      <TouchableOpacity style={[s.secondaryActionBtn, { marginTop: 8 }]} onPress={goToDrawTeams} activeOpacity={0.7}>
        <Ionicons name="football-outline" size={16} color={Arena.neon} />
        <Text style={s.secondaryActionText}>Ver os times na quadra</Text>
      </TouchableOpacity>
    </View>
  );
}

export const TeamsSection = memo(TeamsSectionComponent);
