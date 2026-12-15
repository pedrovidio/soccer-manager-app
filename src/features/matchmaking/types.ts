export type MatchStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'FINISHED' | 'CANCELLED';
export type MatchPhase = 'WAITING_CONFIRMATION' | 'CONFIRMED_WAITING_DRAW' | 'TEAMS_DRAWN' | 'IN_PROGRESS' | 'FINISHED' | 'CANCELLED';
export type PaymentStatus = 'PAID' | 'PENDING' | 'DECLINED';
export type MatchType = 'CAMPO' | 'SOCIETY' | 'FUTSAL';
export type PresenceStatus = 'PENDING' | 'CONFIRMED' | 'WAITLISTED' | 'DECLINED';
export type Gender = 'M' | 'F' | 'ANY';

export interface Match {
  id: string;
  date: string;
  time?: string;
  isoDate?: string;
  groupId?: string;
  location: string;
  city?: string;
  type: MatchType;
  status: MatchStatus;
  isDrafted?: boolean;
  phase?: MatchPhase;
  displayStatus?: string;
  minimumConfirmed?: number;
  totalSlots?: number;
  confirmedSlots?: number;
  totalVacancies?: number;
  reserveVacancies?: number;
  confirmedCount?: number;
  checkedInCount?: number;
  minOverall?: number;
  distanceKm?: number;
  teamA?: string;
  teamB?: string;
  scoreA?: number;
  scoreB?: number;
}

export interface MatchPresence {
  athleteId: string;
  name: string;
  position: string;
  overall: number;
  status: PresenceStatus;
  isGuest: boolean;
  checkedIn?: boolean;
}

export interface GuestSlotConfig {
  guestVacancies: number;
  minAge: number;
  maxAge: number;
  gender: Gender;
  spotRadiusKm: number;
  minOverall: number;
  athleteIds?: string[];
}

export interface MatchDetail {
  id: string;
  groupId: string;
  date: string;
  location: string;
  latitude: number;
  longitude: number;
  type: MatchType;
  status: MatchStatus;
  isDrafted?: boolean;
  phase?: MatchPhase;
  displayStatus?: string;
  minimumConfirmed?: number;
  totalVacancies: number;
  reserveVacancies: number;
  /** Goleiros que vêm pelo app (0, 1 ou 2); os outros são contratados pelo grupo. */
  appGoalkeepers?: number;
  confirmedCount: number;
  checkedInCount?: number;
  checkedInIds?: string[];
  isRecurring: boolean;
  recurrenceSeriesId?: string | null;
  guestConfig: GuestSlotConfig | null;
  homeTeamName: string;
  awayTeamName: string;
  teamComposition?: TeamComposition | null;
  /** Quadra do jogo: escolhida pelo admin (aluguel cobrado do grupo) ou jogo organizado pela quadra. */
  court?: {
    /** Vazio quando a quadra não é parceira (dados digitados pelo admin). */
    courtId: string | null;
    courtName: string;
    venueName: string;
    rentalPrice: number;
    organizedByVenue: boolean;
    isExternal?: boolean;
    /** Chave Pix da quadra não parceira (só para admins). */
    pixKey?: string | null;
  } | null;
  mySpotPayment?: {
    id: string;
    amount: number;
    status: 'PENDING' | 'PAID' | 'CANCELLED';
    dueDate?: string | null;
    paymentReportedAt?: string | null;
    pixKey?: string | null;
  } | null;
  score?: {
    scores: { teamName: string; goals: number }[];
    createdAt: string;
  } | null;
  myRatings?: Record<string, number>;
  presence: MatchPresence[];
}

export interface SpotPayment {
  id: string;
  athleteId: string;
  athleteName: string;
  matchId: string;
  matchLocation: string;
  matchDate: string | null;
  amount: number;
  dueDate: string | null;
  paymentReportedAt: string | null;
}

export interface MatchmakingTeam {
  teamNumber: number;
  name?: string;
  athletes: { id: string; name: string; position: string; overall: number }[];
  averageOverall: number;
}

export interface MatchmakingResponse {
  teams: MatchmakingTeam[];
  overallDifference: number;
}

export interface TeamCompositionTeam extends MatchmakingTeam {
  side: 'HOME' | 'AWAY';
}

export interface TeamComposition {
  teams: TeamCompositionTeam[];
  overallDifference: number;
}

export interface NearbyAthlete {
  id: string;
  name: string;
  approxLatitude: number;
  approxLongitude: number;
  overall: number;
  age: number;
  gender: Gender;
  position: string;
  distanceKm?: number;
  isFavorite: boolean;
  isPremium?: boolean;
}

export interface SpotMarketplaceMatch {
  id: string;
  sourceType: 'GROUP_MATCH' | 'VENUE_IDLE_SLOT';
  sourceId: string;
  groupId: string;
  groupName: string;
  title: string;
  type: MatchType;
  date: string;
  startTime: string;
  location: string;
  distanceKm: number;
  vacanciesLeft: number;
  totalVacancies: number;
  confirmedCount: number;
  averageOverall: number | null;
  courtPrice: number | null;
  pricePerPerson: number;
  spotFee: number;
  minOverall: number;
  minAge: number;
  maxAge: number;
  applicationStatus: 'PENDING' | 'ACCEPTED' | 'WAITLISTED' | 'DECLINED' | null;
}

export interface SpotApplication {
  id: string;
  matchId: string;
  athleteId: string;
  status: 'PENDING' | 'ACCEPTED' | 'WAITLISTED' | 'DECLINED';
  createdAt: string;
  athleteName: string;
  position: string;
  age: number;
  overall: number;
  isEligibleNow: boolean;
  isPremium?: boolean;
}

/** Quadra cadastrada no app que o admin pode escolher para o jogo. */
export interface CourtOption {
  courtId: string;
  courtName: string;
  type: 'CAMPO' | 'SOCIETY' | 'FUTSAL';
  rentalPrice: number;
  venueId: string;
  venueName: string;
  address: string;
  latitude: number;
  longitude: number;
  venueOwnerId: string;
}
