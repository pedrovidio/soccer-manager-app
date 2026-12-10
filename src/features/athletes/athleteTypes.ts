import type { TeamComposition } from '@features/matchmaking/types';

export interface AthleteStats {
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defense: number;
  physical: number;
  overall: number;
}

export interface OverallSnapshot {
  matchId: string;
  date: string;
  overall: number;
}

export interface RecentMatch {
  id: string;
  groupId: string;
  type: string;
  date: string;
  location: string;
  status: string;
  confirmedIds: string[];
  scores: { teamName: string; goals: number }[] | null;
}

export interface AthleteDashboard {
  name?: string;
  gender?: 'M' | 'F';
  birthDate?: string; // ISO string, derivado de birthDate no servidor
  age?: number;       // calculado pelo servidor (athlete.age getter)
  overall?: number;
  position?: string;
  status?: string;
  groupIds?: string[];
  isInjured?: boolean;
  paymentStatus?: 'PAID' | 'PENDING' | 'DECLINED';
  financialDebt?: number;
  photoUrl?: string;
  /** Recorte sem fundo tirado pelo app: quando existe, o atleta aparece como figurinha. */
  stickerPhotoUrl?: string | null;
  pixKey?: string | null;
  plan?: 'FREE' | 'PREMIUM';
  planExpiresAt?: string | null;
  lastFeaturedAt?: string | null;
  confirmedMatches: ConfirmedMatch[];
  // legacy fields (unused but kept for compat)
  totalMatches?: number;
  averageStats?: AthleteStats;
  overallEvolution?: OverallSnapshot[];
  recentMatches?: RecentMatch[];
}

export interface ConfirmedMatch {
  id: string;
  groupId: string;
  type: string;
  date: string;
  time: string;
  isoDate: string;
  location: string;
  status: string;
  isDrafted?: boolean;
  phase?: 'WAITING_CONFIRMATION' | 'CONFIRMED_WAITING_DRAW' | 'TEAMS_DRAWN' | 'IN_PROGRESS' | 'FINISHED' | 'CANCELLED';
  displayStatus?: string;
  minimumConfirmed?: number;
  totalSlots: number;
  confirmedSlots: number;
  minOverall?: number;
  isGroupAdmin?: boolean;
  isConfirmedByMe?: boolean;
  teamComposition?: TeamComposition | null;
}

export interface Invite {
  id: string;
  type: 'GROUP' | 'MATCH';
  // group invite
  groupId?: string;
  groupName?: string;
  invitedBy?: string;
  // match invite
  inviteType?: 'MEMBER' | 'SPOT';
  matchId?: string;
  matchDate?: string;
  matchLocation?: string;
  matchGroupName?: string;
  // common
  status: string;
  createdAt: string;
  respondUrl: string;
}

export type AthleteFinanceStatus = 'PENDING' | 'PAID' | 'CANCELLED';
export type AthleteFinanceType = 'MONTHLY' | 'SPOT';

export interface AthleteFinancePayment {
  id: string;
  amount: number;
  type: AthleteFinanceType;
  status: AthleteFinanceStatus;
  dueDate?: string | null;
  paymentReportedAt?: string | null;
  createdAt: string;
  isOverdue: boolean;
  group?: {
    id: string;
    name: string;
    pixKey?: string | null;
    adminName?: string | null;
    adminPhone?: string | null;
    adminPixKey?: string | null;
  } | null;
  match?: {
    id: string;
    date: string;
    location: string;
    type: string;
    status: string;
  } | null;
  pixQrCodeUrl?: string | null;
  invoiceUrl?: string | null;
}

export interface AthleteFinanceReport {
  athlete: {
    id: string;
    name: string;
    financialDebt: number;
  };
  summary: {
    totalPaid: number;
    totalPending: number;
    totalOverdue: number;
    totalReported: number;
    transactionsCount: number;
    pendingCount: number;
    overdueCount: number;
  };
  byType: {
    type: AthleteFinanceType;
    paid: number;
    pending: number;
    overdue: number;
    count: number;
  }[];
  byGroup: {
    groupId: string;
    groupName: string;
    paid: number;
    pending: number;
    overdue: number;
    count: number;
  }[];
  duePayments: AthleteFinancePayment[];
  payments: AthleteFinancePayment[];
}
