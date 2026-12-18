import { httpClient } from '@lib/httpClient';

export interface InviteLink {
  groupId: string;
  code: string;
  requiresApproval: boolean;
}

export interface InvitePreview {
  groupId: string;
  name: string;
  description: string | null;
  membersCount: number;
  monthlyFee: number;
  spotFee: number;
  requiresApproval: boolean;
  inviterName: string | null;
}

export type JoinOutcome = 'JOINED' | 'PENDING' | 'ALREADY_MEMBER';


export const inviteLinkApi = {
  get: (groupId: string) =>
    httpClient.get<InviteLink>(`/groups/${groupId}/invite-link`).then((r) => r.data),
  regenerate: (groupId: string) =>
    httpClient.post<InviteLink>(`/groups/${groupId}/invite-link/regenerate`).then((r) => r.data),
  setApproval: (groupId: string, requiresApproval: boolean) =>
    httpClient.patch<InviteLink>(`/groups/${groupId}/invite-link`, { requiresApproval }).then((r) => r.data),
  /** Pela mensagem do sininho, que só guarda o id do pedido. */
  respondById: (requestId: string, approve: boolean) =>
    httpClient.patch<{ status: 'APPROVED' | 'REJECTED' }>(`/join-requests/${requestId}`, { approve }).then((r) => r.data),
  preview: (code: string, ref?: string) =>
    httpClient.get<InvitePreview>(`/invite-links/${encodeURIComponent(code)}`, { params: ref ? { ref } : undefined }).then((r) => r.data),
  join: (code: string) =>
    httpClient.post<{ groupId: string; outcome: JoinOutcome }>(`/invite-links/${encodeURIComponent(code)}/join`).then((r) => r.data),
};
