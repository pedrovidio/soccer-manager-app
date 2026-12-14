import { httpClient } from '@lib/httpClient';

export interface RankingAthlete {
  athleteId: string;
  name: string;
  photoUrl: string | null;
  stickerPhotoUrl?: string | null;
  overall?: number;
  isPremium?: boolean;
  points: number;
  wins: number;
  draws: number;
  losses: number;
  goals: number;
}

export interface RankingResponse {
  groupId: string;
  items: RankingAthlete[];
  total: number;
  page: number;
  take: number;
  hasMore: boolean;
}

/** Totais da carreira do atleta, somando todas as partidas. */
export interface CareerStats {
  points: number;
  goals: number;
}

export const rankingApi = {
  /** Ranking de um grupo: todos os membros, com o que fizeram nas partidas encerradas do grupo. */
  listGroup: (groupId: string, page: number, take: number) =>
    httpClient
      .get<RankingResponse>(`/api/ranking/groups/${groupId}`, { params: { page, take } })
      .then((response) => response.data),

  careerStats: () =>
    httpClient
      .get<CareerStats>('/api/ranking/me')
      .then((response) => ({ points: response.data.points, goals: response.data.goals })),
};
