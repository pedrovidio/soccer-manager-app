import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import DrawTeamsScreen from './index';
import { matchApi } from '../../services/matchApi';

const mockBack = jest.fn();
let mockParams: Record<string, string> = {};

jest.mock('expo-router', () => ({
  useRouter: () => ({ back: mockBack, push: jest.fn() }),
  useLocalSearchParams: () => mockParams,
}));
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: 'light' },
  NotificationFeedbackType: { Success: 'success', Error: 'error' },
}));
jest.mock('@features/auth/useAuthStore', () => ({
  useAuthStore: (selector: (state: { athleteId: string }) => unknown) => selector({ athleteId: 'a1' }),
}));
jest.mock('@features/groups/services/groupApi', () => ({
  groupApi: { findById: jest.fn().mockResolvedValue({ teamNames: ['Verde', 'Preto'] }) },
}));
jest.mock('../../services/matchApi', () => ({
  matchApi: { getDetail: jest.fn(), assignTeams: jest.fn() },
}));

const positions = ['Goalkeeper', 'Defender', 'Defender', 'Midfielder', 'Midfielder', 'Forward', 'Forward'];
const presence = Array.from({ length: 14 }, (_, i) => ({
  athleteId: `a${i + 1}`,
  name: `Atleta ${i + 1}`,
  position: positions[i % positions.length],
  overall: 60 + i,
  status: 'CONFIRMED',
  isGuest: false,
}));

function detail(overrides: Record<string, unknown> = {}) {
  return {
    id: 'm1', groupId: 'g1', date: '2026-12-18T23:00:00.000Z', location: 'Arena Central', type: 'SOCIETY',
    status: 'SCHEDULED', phase: 'CONFIRMED_WAITING_DRAW', totalVacancies: 14, reserveVacancies: 0,
    teamComposition: null, presence, ...overrides,
  };
}

function renderScreen() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } } });
  return render(<QueryClientProvider client={client}><DrawTeamsScreen /></QueryClientProvider>);
}

jest.setTimeout(20000);

beforeEach(() => {
  jest.clearAllMocks();
  mockParams = { matchId: 'm1', groupId: 'g1', isAdmin: '1' };
  jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
});

describe('<DrawTeamsScreen />', () => {
  it('draws on the pitch and saves every confirmed athlete in one of the teams', async () => {
    (matchApi.getDetail as jest.Mock).mockResolvedValue(detail());
    (matchApi.assignTeams as jest.Mock).mockResolvedValue({});
    const screen = renderScreen();

    fireEvent.press(await screen.findByText('Sortear times'));
    expect(screen.getByText('Confirmar times')).toBeTruthy();
    expect(screen.getByText('Sortear de novo')).toBeTruthy();

    fireEvent.press(screen.getByText('Confirmar times'));
    await waitFor(() => expect(matchApi.assignTeams).toHaveBeenCalledTimes(1));
    const [matchId, home, away] = (matchApi.assignTeams as jest.Mock).mock.calls[0];
    expect(matchId).toBe('m1');
    expect(home).toHaveLength(7);
    expect(away).toHaveLength(7);
    expect(new Set([...home, ...away])).toEqual(new Set(presence.map((p) => p.athleteId)));
    await waitFor(() => expect(mockBack).toHaveBeenCalled());
  });

  it('goes back to the bench without saving', async () => {
    (matchApi.getDetail as jest.Mock).mockResolvedValue(detail());
    const screen = renderScreen();

    fireEvent.press(await screen.findByText('Sortear times'));
    fireEvent.press(screen.getByText('Voltar ao banco'));
    expect(screen.getByText('Sortear times')).toBeTruthy();
    expect(matchApi.assignTeams).not.toHaveBeenCalled();
  });

  it('shows saved teams read-only to athletes', async () => {
    mockParams = { matchId: 'm1', groupId: 'g1', isAdmin: '0' };
    const athletes = (ids: string[]) => ids.map((id) => ({ id, name: id, position: 'Midfielder', overall: 70 }));
    (matchApi.getDetail as jest.Mock).mockResolvedValue(detail({
      phase: 'TEAMS_DRAWN',
      teamComposition: {
        overallDifference: 0,
        teams: [
          { side: 'HOME', teamNumber: 1, name: 'Verde', averageOverall: 70, athletes: athletes(presence.slice(0, 7).map((p) => p.athleteId)) },
          { side: 'AWAY', teamNumber: 2, name: 'Preto', averageOverall: 70, athletes: athletes(presence.slice(7).map((p) => p.athleteId)) },
        ],
      },
    }));
    const screen = renderScreen();

    expect(await screen.findByText('Times sorteados. Assim eles entram na quadra.')).toBeTruthy();
    expect(screen.getByText('Atleta (você)')).toBeTruthy();
    expect(screen.queryByText('Sortear de novo')).toBeNull();
    expect(screen.queryByText('Sortear times')).toBeNull();
  });
});
