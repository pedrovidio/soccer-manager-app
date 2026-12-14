import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { useFeatureAccess } from '@features/app-config/hooks/useFeatureAccess';
import { Arena } from '@ui/tokens/theme';
import { AthleteAvatar } from '@features/athletes/components/AthleteAvatar/AthleteAvatar';
import { useAuthStore } from '@features/auth/useAuthStore';
import { useFavoriteGroup } from '@features/groups/hooks/useFavoriteGroup';
import { useGroups } from '@features/groups/hooks/useGroupQueries';
import { ChipRow } from '@ui/primitives/ChipRow';
import { RankingAthlete } from '../services/rankingApi';
import { useRanking } from '../hooks/useRanking';
import { styles } from './styles';
import { useSponsorQuery } from '@features/home/hooks/useSponsorQuery';
import { SponsorBanner } from '@ui/composites/SponsorBanner';

interface RankingRowProps {
  athlete: RankingAthlete;
  position: number;
  isCurrentAthlete: boolean;
}

const RankingRow = memo(function RankingRow({
  athlete,
  position,
  isCurrentAthlete,
}: RankingRowProps) {
  return (
    <View style={[styles.card, isCurrentAthlete && styles.currentCard]}>
      <View style={styles.positionBox}>
        <Text style={[styles.position, position <= 3 && styles.podiumPosition]}>
          #{position}
        </Text>
      </View>

      <AthleteAvatar
        size="md"
        name={athlete.name}
        photoUrl={athlete.photoUrl}
        stickerPhotoUrl={athlete.stickerPhotoUrl}
        isPremium={athlete.isPremium}
        overall={athlete.overall}
      />

      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>{athlete.name}</Text>
          {isCurrentAthlete && <Text style={styles.youBadge}>Voce</Text>}
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="checkmark" size={13} color={Arena.neon} />
            <Text style={styles.statValue}>{athlete.wins}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statIconText}>=</Text>
            <Text style={styles.statValue}>{athlete.draws}</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="close" size={14} color={Arena.error} />
            <Text style={styles.statValue}>{athlete.losses}</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="football-outline" size={13} color={Arena.textSubtle} />
            <Text style={styles.statValue}>{athlete.goals}</Text>
          </View>
        </View>
      </View>

      <View style={styles.pointsBox}>
        <Text style={styles.points}>{athlete.points}</Text>
        <Text style={styles.pointsLabel}>pts</Text>
      </View>
    </View>
  );
});

export default function RankingScreen() {
  const access = useFeatureAccess('RANKING_ACCESS');
  if (access.isLoading) return null;
  if (!access.hasAccess) {
    return <Redirect href="/" />;
  }

  return <RankingContent />;
}

function RankingContent() {
  const athleteId = useAuthStore((state) => state.athleteId) ?? '';
  const groupsQuery = useGroups(athleteId);
  const { favoriteId } = useFavoriteGroup(athleteId);
  const groups = useMemo(() => groupsQuery.data ?? [], [groupsQuery.data]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  // Começa no grupo favorito (ou no primeiro). Se o grupo escolhido sumir da lista, volta para o padrão.
  useEffect(() => {
    if (groups.length === 0) { setSelectedGroupId(null); return; }
    setSelectedGroupId((current) => {
      if (current && groups.some((group) => group.id === current)) return current;
      return groups.find((group) => group.id === favoriteId)?.id ?? groups[0]!.id;
    });
  }, [favoriteId, groups]);

  const selectedGroup = groups.find((group) => group.id === selectedGroupId) ?? null;
  const groupOptions = useMemo(() => groups.map((group) => ({ value: group.id, label: group.name })), [groups]);
  const ranking = useRanking(selectedGroupId);
  const { data: rankingSponsor } = useSponsorQuery('RANKING_FEED');

  const loadMore = useCallback(() => {
    if (!ranking.isFetchingNextPage && ranking.hasNextPage) {
      ranking.fetchNextPage();
    }
  }, [ranking]);

  const listData = useMemo(() => {
    if (!ranking.athletes || ranking.athletes.length === 0) return [];
    const data = [...ranking.athletes];
    if (data.length >= 3) {
      data.splice(3, 0, { athleteId: 'ranking-ad-item', isAd: true } as any);
    }
    return data;
  }, [ranking.athletes]);

  const renderItem = useCallback(({ item, index }: { item: any; index: number }) => {
    if (item.isAd) {
      return <SponsorBanner sponsorData={rankingSponsor} />;
    }

    const displayPosition = index >= 3 ? index : index + 1;

    return (
      <RankingRow
        athlete={item}
        position={displayPosition}
        isCurrentAthlete={item.athleteId === athleteId}
      />
    );
  }, [athleteId, rankingSponsor]);

  const footer = ranking.isFetchingNextPage ? (
    <View style={styles.footerLoader}>
      <ActivityIndicator color={Arena.neon} />
    </View>
  ) : null;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow} numberOfLines={1}>{selectedGroup ? selectedGroup.name : 'Por grupo'}</Text>
          <Text style={styles.title}>Ranking</Text>
        </View>
        <View style={styles.totalPill}>
          <Ionicons name="trophy-outline" size={16} color={Arena.neon} />
          <Text style={styles.totalText}>{ranking.total}</Text>
        </View>
      </View>

      {groups.length > 1 && (
        <View style={styles.groupChips}>
          <ChipRow options={groupOptions} selectedValue={selectedGroupId ?? ''} onSelect={(value) => setSelectedGroupId(String(value))} />
        </View>
      )}

      {groupsQuery.isLoading || (ranking.isLoading && !!selectedGroupId) ? (
        <View style={styles.state}>
          <ActivityIndicator color={Arena.neon} />
          <Text style={styles.stateText}>Carregando ranking...</Text>
        </View>
      ) : groups.length === 0 ? (
        <View style={styles.state}>
          <Ionicons name="people-outline" size={30} color={Arena.textSubtle} />
          <Text style={styles.stateTitle}>Sem grupo ainda</Text>
          <Text style={styles.stateText}>O ranking é de cada grupo. Entre em um grupo para ver a sua posição.</Text>
        </View>
      ) : ranking.isError || groupsQuery.isError ? (
        <View style={styles.state}>
          <Ionicons name="alert-circle-outline" size={28} color={Arena.error} />
          <Text style={styles.stateTitle}>Nao foi possivel carregar</Text>
          <Text style={styles.stateText}>Puxe para atualizar e tente novamente.</Text>
        </View>
      ) : (
        <FlatList
          data={listData}
          keyExtractor={(item) => item.athleteId}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          ListFooterComponent={footer}
          ListEmptyComponent={(
            <View style={styles.state}>
              <Ionicons name="podium-outline" size={30} color={Arena.textSubtle} />
              <Text style={styles.stateTitle}>Ranking vazio</Text>
              <Text style={styles.stateText}>Os membros do grupo aparecem aqui.</Text>
            </View>
          )}
          refreshControl={(
            <RefreshControl
              refreshing={ranking.isRefetching && !ranking.isFetchingNextPage}
              onRefresh={ranking.refetch}
              tintColor={Arena.neon}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}
