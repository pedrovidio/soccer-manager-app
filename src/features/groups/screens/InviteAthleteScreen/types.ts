import { AthleteSearchResult, GroupInviteItem } from '@features/groups/groupTypes';

export type ResendState = 'idle' | 'sending' | 'sent' | 'error';
export type InviteState = 'idle' | 'sending' | 'sent' | 'error';

export type InviteSection =
  | {
      key: 'results' | 'suggestions';
      title: string;
      type: 'results';
      data: Array<AthleteSearchResult | { __empty: true }>;
    }
  | {
      key: 'pending';
      title: string;
      type: 'pending';
      data: GroupInviteItem[];
    };
