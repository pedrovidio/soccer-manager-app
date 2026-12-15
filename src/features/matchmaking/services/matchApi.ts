import { httpClient } from '@lib/httpClient';
import { z } from 'zod';
import { CourtOption, Match, MatchDetail, GuestSlotConfig, NearbyAthlete, SpotPayment, MatchmakingResponse, SpotMarketplaceMatch, SpotApplication } from '../types';

export const registerRatingRequestSchema = z.object({
  evaluatedAthleteId: z.string(),
  stars: z.number().int().min(1).max(5),
});

export type RegisterRatingRequest = z.infer<typeof registerRatingRequestSchema>;

export interface CreateMatchPayload {
  adminId: string;
  groupId: string;
  type: 'CAMPO' | 'SOCIETY' | 'FUTSAL';
  date: string;
  location: string;
  latitude: number;
  longitude: number;
  totalVacancies: number;
  reserveVacancies: number;
  /** Goleiros que vêm pelo app (0, 1 ou 2); os outros são contratados e ficam fora do sorteio. */
  appGoalkeepers: number;
  spotRadiusKm: number;
  minOverall: number;
  minAge: number;
  maxAge: number;
  isRecurring: boolean;
  /** Quadra cadastrada: o aluguel dela é cobrado do grupo depois do jogo. */
  courtId?: string;
  /** Quadra não parceira digitada pelo admin: lembrete de pagar depois do jogo. */
  externalCourt?: { name: string; pixKey: string; rentalPrice: number };
}

export type MatchCourtChoice = { courtId: string } | { externalCourt: { name: string; pixKey: string; rentalPrice: number } };

export const matchApi = {
  searchCourts: (filters: { query?: string; type?: CourtOption['type'] }) =>
    httpClient.get<CourtOption[]>('/courts/search', { params: filters }).then((r) => r.data),

  setMatchCourt: (matchId: string, choice: MatchCourtChoice) =>
    httpClient.put(`/matches/${matchId}/court`, choice).then((r) => r.data),

  removeMatchCourt: (matchId: string) =>
    httpClient.delete(`/matches/${matchId}/court`).then((r) => r.data),

  listByGroup: (groupId: string) =>
    httpClient.get<Match[]>(`/groups/${groupId}/matches`).then((r) => r.data),

  create: (payload: CreateMatchPayload) =>
    httpClient.post('/matches', payload).then((r) => r.data),

  update: (matchId: string, payload: Partial<CreateMatchPayload> & { adminId: string }) =>
    httpClient.patch(`/matches/${matchId}`, payload).then((r) => r.data),

  getDetail: (matchId: string, requesterId?: string) =>
    httpClient.get<MatchDetail>(`/matches/${matchId}`, { params: requesterId ? { requesterId } : undefined }).then((r) => r.data),

  updatePresence: (matchId: string, athleteId: string, status: 'CONFIRMED' | 'DECLINED') =>
    status === 'CONFIRMED'
      ? httpClient.post(`/matches/${matchId}/confirm-presence`, { athleteId }).then((r) => r.data)
      : Promise.reject(new Error('Decline presence requires a match invite id; use respondInvite instead.')),

  openGuestSlots: (matchId: string, adminId: string, config: GuestSlotConfig, athleteIds?: string[]) =>
    httpClient.post(`/matches/${matchId}/open-vacancies`, { adminId, ...config, ...(athleteIds ? { athleteIds } : {}) }).then((r) => r.data),

  closeGuestSlots: (matchId: string, adminId: string) =>
    httpClient.delete(`/matches/${matchId}/open-vacancies`, { data: { adminId } }).then((r) => r.data),

  nearbyAthletes: (matchId: string, config: Partial<GuestSlotConfig>) =>
    httpClient.get<NearbyAthlete[]>(`/matches/${matchId}/nearby-athletes`, { params: config }).then((r) => r.data),

  respondInvite: (inviteId: string, athleteId: string, accept: boolean) =>
    httpClient.patch(`/match-invites/${inviteId}/respond`, { athleteId, accept }).then((r) => r.data),

  checkIn: (matchId: string, athleteId: string) =>
    httpClient.post(`/matches/${matchId}/check-in`, { athleteId }).then((r) => r.data),

  cancelPresence: (matchId: string) =>
    httpClient.delete(`/matches/${matchId}/confirm-presence`).then((r) => r.data),

  /** Salva os times escolhidos na tela de sorteio (todos os confirmados, cada um em um time). */
  assignTeams: (matchId: string, homePlayerIds: string[], awayPlayerIds: string[]) =>
    httpClient.put(`/matches/${matchId}/teams`, { homePlayerIds, awayPlayerIds }).then((r) => r.data),

  matchmaking: (matchId: string, teamsCount = 2) =>
    httpClient.post<MatchmakingResponse>(`/matches/${matchId}/matchmaking`, { teamsCount }).then((r) => r.data),

  registerRating: (
    matchId: string,
    payload: RegisterRatingRequest,
  ) =>
    httpClient.post(`/matches/${matchId}/ratings`, registerRatingRequestSchema.parse(payload)).then((r) => r.data),

  registerScore: (matchId: string, homeScore: number, awayScore: number) =>
    httpClient.post(`/matches/${matchId}/score`, { homeScore, awayScore }).then((r) => r.data),

  cancelMatch: (matchId: string, adminId: string, reason: string) =>
    httpClient.patch(`/matches/${matchId}/cancel`, { adminId, reason }).then((r) => r.data),

  cancelRecurringMatches: (matchId: string, adminId: string, reason: string) =>
    httpClient.patch<{ success: boolean; cancelledCount: number }>(`/matches/${matchId}/cancel-recurring`, { adminId, reason }).then((r) => r.data),

  finishMatch: (matchId: string, adminId: string, comment?: string) =>
    httpClient.patch(`/matches/${matchId}/finish`, { adminId, comment }).then((r) => r.data),

  reportSpotPayment: (matchId: string, athleteId: string) =>
    httpClient.post(`/matches/${matchId}/spot-payment/report`, { athleteId }).then((r) => r.data),

  listSpotPayments: (groupId: string, requesterId: string) =>
    httpClient.get<SpotPayment[]>(`/groups/${groupId}/spot-payments`, { params: { requesterId } }).then((r) => r.data),

  confirmSpotPayment: (transactionId: string, adminId: string) =>
    httpClient.patch(`/spot-payments/${transactionId}/confirm`, { adminId }).then((r) => r.data),

  listMarketplaceSpotMatches: () =>
    httpClient.get<SpotMarketplaceMatch[]>('/marketplace/spot-matches').then((r) => r.data),

  listSpotApplications: (matchId: string) =>
    httpClient.get<SpotApplication[]>(`/matches/${matchId}/spot-applications`).then((r) => r.data),

  applyToSpotMatch: (matchId: string) =>
    httpClient.post(`/matches/${matchId}/spot-applications`).then((r) => r.data as { id: string; status: 'PENDING' | 'ACCEPTED' | 'WAITLISTED' | 'DECLINED' }),

  applyToMarketplaceOpportunity: (sourceType: 'GROUP_MATCH' | 'VENUE_IDLE_SLOT', sourceId: string) =>
    httpClient
      .post(`/marketplace/opportunities/${sourceType}/${sourceId}/applications`)
      .then((r) => r.data as { id: string; status: 'PENDING' | 'ACCEPTED' | 'WAITLISTED' | 'DECLINED' }),

  respondSpotApplication: (applicationId: string, accept: boolean) =>
    httpClient.patch(`/spot-applications/${applicationId}/respond`, { accept }).then((r) => r.data),
};
