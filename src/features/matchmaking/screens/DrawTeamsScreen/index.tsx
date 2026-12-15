import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, SafeAreaView, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@features/auth/useAuthStore';
import { groupApi } from '@features/groups/services/groupApi';
import { queryKeys } from '@lib/queryKeys';
import { BackButton } from '@ui/composites/BackButton';
import { Arena } from '@ui/tokens/theme';
import { matchApi } from '../../services/matchApi';
import { deriveMatchPhase } from '../../utils/matchPhase';
import { formatDateTime, posLabel } from '../../utils/formatters';
import { appKeeperIds, benchSpots, drawBalancedTeams, DrawPlayer, drawPosition, DrawResult, formationSpots, hiredKeeperSides, lineAverage, lineOf, POSITION_ORDER } from '../../utils/teamDraw';
import { s as base } from '../MatchHomeScreen.styles';
import { teamNameFallback } from '../MatchHomeScreen/options';
import { DrawPitch } from './DrawPitch';
import { s, TEAM_COLORS } from './DrawTeamsScreen.styles';

const dec = (value: number) => value.toFixed(1).replace('.', ',');
const sameIds = (a: string[], b: string[]) => a.length === b.length && a.every((id) => b.includes(id));

export default function DrawTeamsScreen() {
  const router = useRouter();
  const qc = useQueryClient();
  const { matchId, groupId, isAdmin: isAdminParam } = useLocalSearchParams<{ matchId: string; groupId: string; isAdmin: string }>();
  const athleteId = useAuthStore((state) => state.athleteId) ?? '';
  const isAdmin = isAdminParam === '1';

  // null = mostrando o que está salvo; { home: [], away: [] } vazio = de volta ao banco.
  const [draft, setDraft] = useState<DrawResult | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['match-detail', matchId],
    queryFn: () => matchApi.getDetail(matchId!, athleteId),
    enabled: !!matchId,
  });
  const { data: group } = useQuery({
    queryKey: ['group', groupId],
    queryFn: () => groupApi.findById(groupId!),
    enabled: !!groupId,
    staleTime: 5 * 60_000,
  });

  const players: DrawPlayer[] = useMemo(() => (data?.presence ?? [])
    .filter((presence) => presence.status === 'CONFIRMED')
    .map((presence) => ({ id: presence.athleteId, name: presence.name, position: presence.position, overall: presence.overall })), [data?.presence]);
  const playerIds = useMemo(() => players.map((player) => player.id), [players]);
  const overallById = useMemo(() => new Map(players.map((player) => [player.id, player.overall])), [players]);
  // Goleiros que vêm pelo app (os outros são contratados); um goleiro a mais joga no meio.
  const appGoalkeepers = data?.appGoalkeepers ?? 2;
  const keepers = useMemo(() => appKeeperIds(players, appGoalkeepers), [appGoalkeepers, players]);
  const positionById = useMemo(() => new Map(players.map((player) => [player.id, drawPosition(player, keepers)])), [keepers, players]);

  const saved: DrawResult | null = useMemo(() => {
    const teams = data?.teamComposition?.teams;
    if (!teams?.length) return null;
    const home = teams.find((team) => team.side === 'HOME') ?? teams[0];
    const away = teams.find((team) => team.side === 'AWAY') ?? teams[1];
    if (!home || !away) return null;
    return { home: home.athletes.map((a) => a.id), away: away.athletes.map((a) => a.id) };
  }, [data?.teamComposition]);

  // Se a lista de confirmados mudou desde o sorteio, o rascunho não vale mais.
  const draftValid = !!draft && (draft.home.length + draft.away.length === 0 || sameIds([...draft.home, ...draft.away], playerIds));
  const shown = draft && draftValid ? (draft.home.length ? draft : null) : saved;
  const pending = !!draft && draftValid && draft.home.length > 0;

  const phase = data ? (data.phase ?? deriveMatchPhase({ status: data.status, type: data.type, confirmedCount: players.length, isDrafted: data.isDrafted, appGoalkeepers })) : null;
  const canDraw = isAdmin && data?.status === 'SCHEDULED' && (phase === 'CONFIRMED_WAITING_DRAW' || phase === 'TEAMS_DRAWN') && players.length >= 2;
  const teamNames = [group?.teamNames?.[0] || teamNameFallback(1), group?.teamNames?.[1] || teamNameFallback(2)];

  const spots = useMemo(
    () => (shown ? formationSpots(shown, positionById) : benchSpots(playerIds)),
    [playerIds, positionById, shown],
  );

  const draw = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setDraft(drawBalancedTeams(players, { appGoalkeepers }));
  }, [appGoalkeepers, players]);

  const saveMutation = useMutation({
    mutationFn: (result: DrawResult) => matchApi.assignTeams(matchId!, result.home, result.away),
    onSuccess: async () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await qc.refetchQueries({ queryKey: ['match-detail', matchId], type: 'active' });
      qc.invalidateQueries({ queryKey: queryKeys.home(athleteId) });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard(athleteId) });
      setDraft(null);
      Alert.alert('Times salvos', 'Os confirmados foram avisados.');
      router.back();
    },
    onError: (error: any) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      refetch();
      Alert.alert('Erro', error?.response?.data?.error || 'Não foi possível salvar os times. A lista de confirmados pode ter mudado; sorteie de novo.');
    },
  });

  if (isLoading) {
    return <SafeAreaView style={[base.safe, base.center]}><ActivityIndicator size="large" color={Arena.neon} /></SafeAreaView>;
  }
  if (isError || !data) {
    return (
      <SafeAreaView style={[base.safe, base.center]}>
        <Ionicons name="alert-circle-outline" size={40} color={Arena.error} />
        <Text style={base.errorText}>Erro ao carregar a partida</Text>
        <TouchableOpacity style={base.retryBtn} onPress={() => refetch()}><Text style={base.retryText}>Tentar novamente</Text></TouchableOpacity>
      </SafeAreaView>
    );
  }

  const { date, time } = formatDateTime(data.date);
  const average = (ids: string[]) => lineAverage(ids, overallById, keepers, appGoalkeepers);
  const diff = shown ? Math.abs(average(shown.home) - average(shown.away)) : 0;
  const hiredSides = shown ? hiredKeeperSides(shown, keepers, appGoalkeepers) : [];
  const hiredCount = 2 - appGoalkeepers;
  const appKeeperSide = shown && appGoalkeepers === 1 ? (['home', 'away'] as const).find((side) => shown[side].some((id) => keepers.has(id))) : undefined;
  const keeperWhy = appGoalkeepers === 2
    ? 'Cada posição foi dividida entre os dois times.'
    : appKeeperSide
      ? `O goleiro do app foi para o ${teamNames[appKeeperSide === 'home' ? 0 : 1]}, que tinha a média menor; o ${teamNames[appKeeperSide === 'home' ? 1 : 0]} joga com o goleiro contratado. A média conta só a linha.`
      : appGoalkeepers === 0
        ? 'Os dois goleiros são contratados: o sorteio dividiu só os jogadores de linha.'
        : 'Nenhum goleiro do app confirmou: o sorteio dividiu só os jogadores de linha.';
  const lineCount = (ids: string[], line: string) => ids.filter((id) => lineOf(positionById.get(id) ?? '') === line).length;
  const why = shown
    ? `${diff < 0.05 ? 'Médias iguais.' : `Diferença de ${dec(diff)} na média.`} ${keeperWhy}`
    : 'O app separa por posição e equilibra pela nota (OVR) de cada um.';

  const teamCard = (index: 0 | 1) => {
    const key = index === 0 ? 'home' : 'away';
    const ids = shown ? [...shown[key]].sort((a, b) => POSITION_ORDER.indexOf(lineOf(positionById.get(a) ?? '')) - POSITION_ORDER.indexOf(lineOf(positionById.get(b) ?? ''))) : [];
    const byId = new Map(players.map((player) => [player.id, player]));
    return (
      <View style={s.card}>
        <View style={s.cardHead}>
          <View style={s.cardName}>
            <View style={[s.cardDot, { backgroundColor: TEAM_COLORS[key].bg }, key === 'away' && { borderWidth: 1.5, borderColor: Arena.textSubtle }]} />
            <Text style={s.cardTitle} numberOfLines={1}>{teamNames[index]}</Text>
          </View>
          <Text style={s.cardSmall}>{shown ? 'média' : '—'}</Text>
        </View>
        {shown && hiredSides.includes(key) ? (
          <View style={s.row}>
            <Text style={[s.rowName, s.rowHired]} numberOfLines={1}>Contratado</Text>
            <Text style={[s.rowMeta, s.rowHired]}>GOL · fora</Text>
          </View>
        ) : null}
        {shown ? ids.map((id, i) => {
          const player = byId.get(id);
          if (!player) return null;
          const me = id === athleteId;
          return (
            <View key={id} style={[s.row, i === ids.length - 1 && s.rowLast]}>
              <Text style={[s.rowName, me && s.rowMe]} numberOfLines={1}>{player.name.split(' ')[0]}{me ? ' (você)' : ''}</Text>
              <Text style={s.rowMeta}>{posLabel(positionById.get(id) ?? player.position)} · {player.overall}</Text>
            </View>
          );
        }) : <Text style={s.wait}>Esperando o sorteio</Text>}
        {shown ? <Text style={[s.avg, { color: key === 'home' ? Arena.success : Arena.text }]}>{dec(average(shown[key]))}</Text> : null}
      </View>
    );
  };

  const goalkeepersSplit = shown ? lineCount(shown.home, 'Goalkeeper') + lineCount(shown.away, 'Goalkeeper') : 0;

  return (
    <SafeAreaView style={base.safe}>
      <View style={base.header}>
        <BackButton />
        <View style={base.rowContent}>
          <Text style={base.headerTitle} numberOfLines={1}>Sorteio dos times</Text>
          <Text style={base.headerSub} numberOfLines={1}>{data.location} - {date}</Text>
        </View>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={base.scrollContent}>
        <View style={[base.section]}>
          <Text style={s.lead}>
            {shown && !pending
              ? 'Times sorteados. Assim eles entram na quadra.'
              : `${players.length} confirmados. ${canDraw ? 'Aperte o botão e veja os times se formarem na quadra.' : ''}`}
          </Text>
          <View style={s.box}>
            <DrawPitch players={players} spots={spots} meId={athleteId} hiredKeepers={hiredSides} benchLabel={`${players.length} confirmados${hiredCount ? ` + ${hiredCount === 1 ? '1 goleiro contratado' : '2 goleiros contratados'}` : ''} · ${time}`} />
            <View style={s.cards}>{teamCard(0)}{teamCard(1)}</View>
            <Text style={s.why}>
              {why}{shown && appGoalkeepers === 2 && goalkeepersSplit === 0 ? ' Ninguém confirmou como goleiro.' : ''}
            </Text>

            <View style={s.actions}>
              {canDraw && !shown && (
                <TouchableOpacity style={s.primaryBtn} onPress={draw} activeOpacity={0.8} accessibilityRole="button">
                  <Ionicons name="shuffle-outline" size={18} color={Arena.buttonLabelPrimary} />
                  <Text style={s.primaryText}>Sortear times</Text>
                </TouchableOpacity>
              )}
              {canDraw && pending && (
                <>
                  <TouchableOpacity
                    style={[s.primaryBtn, saveMutation.isPending && s.disabled]}
                    onPress={() => draft && saveMutation.mutate(draft)}
                    disabled={saveMutation.isPending}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                  >
                    {saveMutation.isPending
                      ? <ActivityIndicator color={Arena.buttonLabelPrimary} />
                      : <Ionicons name="checkmark-circle-outline" size={18} color={Arena.buttonLabelPrimary} />}
                    <Text style={s.primaryText}>{saveMutation.isPending ? 'Salvando...' : 'Confirmar times'}</Text>
                  </TouchableOpacity>
                  <View style={s.secondaryRow}>
                    <TouchableOpacity style={s.secondaryBtn} onPress={draw} disabled={saveMutation.isPending} activeOpacity={0.8} accessibilityRole="button">
                      <Ionicons name="shuffle-outline" size={16} color={Arena.text} />
                      <Text style={s.secondaryText}>Sortear de novo</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.linkBtn} onPress={() => setDraft({ home: [], away: [] })} disabled={saveMutation.isPending} accessibilityRole="button">
                      <Text style={s.linkText}>Voltar ao banco</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
              {canDraw && shown && !pending && (
                <TouchableOpacity style={s.primaryBtn} onPress={draw} activeOpacity={0.8} accessibilityRole="button">
                  <Ionicons name="shuffle-outline" size={18} color={Arena.buttonLabelPrimary} />
                  <Text style={s.primaryText}>Sortear de novo</Text>
                </TouchableOpacity>
              )}
              {!canDraw && !shown && (
                <Text style={s.note}>Só quem administra o grupo sorteia, depois que o jogo atinge o mínimo de confirmados.</Text>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
