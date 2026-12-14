import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Arena } from '@ui/tokens/theme';
import { s } from '../MatchHomeScreen.styles';
import { MatchHomeController } from './types';

type MatchActionsSectionProps = {
  controller: MatchHomeController;
};

function MatchActionsSectionComponent({ controller }: MatchActionsSectionProps) {
  const {
    cancelPresenceMutation,
    confirmCancelPresence,
    confirmPresenceMutation,
    data,
    goToDrawTeams,
    isAdmin,
    summary,
  } = controller;

  if (!data || !summary) return null;

  const isFinished = data.status === 'FINISHED';
  const isCancelled = data.status === 'CANCELLED';
  if (isFinished || isCancelled) return null;

  const isParticipant = summary.currentPresence?.status === 'CONFIRMED';
  // Fora da lista do grupo (ex.: avulso com convite pendente): a entrada é pelo convite, não pelo check-in.
  const outsideGroupList = !summary.currentPresence && !isAdmin;
  // Com o jogo em andamento não dá mais para entrar ou sair da lista.
  const showCheckIn = summary.phase !== 'TEAMS_DRAWN' && data.status !== 'IN_PROGRESS';
  const showDrawTeams = isAdmin && (summary.canDrawTeams || summary.canRedrawTeams);
  // Sem quórum o botão aparece travado, para o admin saber que o sorteio existe e quando libera.
  const drawLocked = isAdmin && summary.phase === 'WAITING_CONFIRMATION';

  if (!showCheckIn && !showDrawTeams && !drawLocked) return null;

  return (
    <View style={s.section}>
      <Text style={s.sectionTitle}>Acoes da partida</Text>
      <View style={s.matchActionsCard}>
        {showCheckIn && (
          outsideGroupList ? (
            <Text style={[s.secondaryActionText, { color: Arena.textMuted }]}>
              Para entrar neste jogo, aceite o convite nas notificacoes.
            </Text>
          ) : isParticipant ? (
            <TouchableOpacity
              style={[s.secondaryActionBtn, s.secondaryActionDanger]}
              onPress={confirmCancelPresence}
              disabled={cancelPresenceMutation.isPending}
              activeOpacity={0.7}
            >
              <Ionicons name="exit-outline" size={16} color={Arena.error} />
              <Text style={[s.secondaryActionText, { color: Arena.error }]}>
                {cancelPresenceMutation.isPending ? 'Cancelando...' : 'Cancelar check-in'}
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[s.secondaryActionBtn, s.secondaryActionDone]}
              onPress={() => confirmPresenceMutation.mutate()}
              disabled={confirmPresenceMutation.isPending}
              activeOpacity={0.7}
            >
              <Ionicons name="checkmark-circle-outline" size={16} color={Arena.success} />
              <Text style={[s.secondaryActionText, { color: Arena.success }]}>
                {confirmPresenceMutation.isPending ? 'Confirmando...' : 'Confirmar check-in'}
              </Text>
            </TouchableOpacity>
          )
        )}

        {showDrawTeams && (
          <View style={s.inlineActionRow}>
            <TouchableOpacity style={[s.secondaryActionBtn, s.flex1]} onPress={goToDrawTeams} activeOpacity={0.7}>
              <Ionicons name="shuffle-outline" size={16} color={Arena.neon} />
              <Text style={s.secondaryActionText}>{summary.canRedrawTeams ? 'Sortear de novo' : 'Sortear times'}</Text>
            </TouchableOpacity>
          </View>
        )}

        {drawLocked && (
          <View style={s.inlineActionRow}>
            <View style={[s.secondaryActionBtn, s.flex1, { opacity: 0.5 }]} accessibilityState={{ disabled: true }}>
              <Ionicons name="lock-closed-outline" size={16} color={Arena.textMuted} />
              <Text style={[s.secondaryActionText, { color: Arena.textMuted }]}>
                Sortear times · libera com {summary.minimumConfirmed} confirmados
              </Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

export const MatchActionsSection = memo(MatchActionsSectionComponent);
