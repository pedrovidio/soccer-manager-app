import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RankingScreen from './RankingScreen';
import { rankingApi } from '../services/rankingApi';

let mockGroups: { id: string; name: string }[] = [];

jest.mock('expo-router', () => ({ Redirect: () => null }));
jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return { SafeAreaView: View };
});
jest.mock('@features/app-config/hooks/useFeatureAccess', () => ({
  useFeatureAccess: () => ({ isLoading: false, hasAccess: true }),
}));
jest.mock('@features/home/hooks/useSponsorQuery', () => ({ useSponsorQuery: () => ({ data: null }) }));
jest.mock('@ui/composites/SponsorBanner', () => ({ SponsorBanner: () => null }));
jest.mock('@features/athletes/components/AthleteAvatar/AthleteAvatar', () => ({ AthleteAvatar: () => null }));
jest.mock('@features/auth/useAuthStore', () => ({
  useAuthStore: (selector: (state: { athleteId: string }) => unknown) => selector({ athleteId: 'a1' }),
}));
jest.mock('@features/groups/hooks/useFavoriteGroup', () => ({ useFavoriteGroup: () => ({ favoriteId: 'g2' }) }));
jest.mock('@features/groups/hooks/useGroupQueries', () => ({
  useGroups: () => ({ data: mockGroups, isLoading: false, isError: false }),
}));
jest.mock('../services/rankingApi', () => ({ rankingApi: { listGroup: jest.fn() } }));

const row = (athleteId: string, name: string, points: number) => ({
  athleteId, name, photoUrl: null, points, wins: points / 3, draws: 0, losses: 0, goals: 1,
});

function renderScreen() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  return render(<QueryClientProvider client={client}><RankingScreen /></QueryClientProvider>);
}

jest.setTimeout(20000);

beforeEach(() => {
  jest.clearAllMocks();
  (rankingApi.listGroup as jest.Mock).mockImplementation((groupId: string) => Promise.resolve({
    groupId,
    items: groupId === 'g1' ? [row('a1', 'Lucas', 9)] : [row('a2', 'Rafael', 6), row('a1', 'Lucas', 3)],
    total: groupId === 'g1' ? 1 : 2,
    page: 1,
    take: 20,
    hasMore: false,
  }));
});

describe('<RankingScreen />', () => {
  it('opens on the favorite group and switches group with the chips', async () => {
    mockGroups = [{ id: 'g1', name: 'Futsal dos Amigos' }, { id: 'g2', name: 'Pelada da Sexta' }];
    const screen = renderScreen();

    expect(await screen.findByText('Rafael')).toBeTruthy();
    expect(rankingApi.listGroup).toHaveBeenCalledWith('g2', 1, 20);

    fireEvent.press(screen.getByText('Futsal dos Amigos'));
    expect(await screen.findByText('9')).toBeTruthy();
    expect(rankingApi.listGroup).toHaveBeenCalledWith('g1', 1, 20);
    expect(screen.queryByText('Rafael')).toBeNull();
  });

  it('explains that the ranking is per group when the athlete has none', async () => {
    mockGroups = [];
    const screen = renderScreen();

    expect(await screen.findByText('Sem grupo ainda')).toBeTruthy();
    expect(rankingApi.listGroup).not.toHaveBeenCalled();
  });
});
