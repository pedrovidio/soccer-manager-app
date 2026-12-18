import { useCallback } from 'react';
import { Alert } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@features/auth/useAuthStore';
import { inviteLinkApi } from '@features/groups/inviteLink/inviteLinkApi';
import { queryKeys } from '@lib/queryKeys';
import { Notification } from '../types';

/**
 * Admin aprova ou recusa, pela mensagem, quem pediu para entrar no grupo pelo link.
 * Depois da resposta a mensagem fica lida (sem botões) para todos os admins.
 */
export function useRespondJoinRequest() {
  const qc = useQueryClient();
  const athleteId = useAuthStore((s) => s.athleteId) ?? '';
  const key = queryKeys.notifications(athleteId);

  const markAnswered = (requestId: string) =>
    qc.setQueryData<Notification[]>(key, (prev) =>
      (prev ?? []).map((n) => (n.referenceId === requestId ? { ...n, read: true } : n)),
    );

  const refresh = () => {
    qc.invalidateQueries({ queryKey: key });
    qc.invalidateQueries({ queryKey: queryKeys.home(athleteId) });
    qc.invalidateQueries({ queryKey: queryKeys.groupHomes() });
    qc.invalidateQueries({ queryKey: queryKeys.groups(athleteId) });
  };

  const mutation = useMutation({
    mutationFn: ({ requestId, approve }: { requestId: string; approve: boolean; name: string }) =>
      inviteLinkApi.respondById(requestId, approve),
    onSuccess: (data, { requestId, name }) => {
      markAnswered(requestId);
      refresh();
      Alert.alert(
        data.status === 'APPROVED' ? 'Entrou no grupo' : 'Pedido recusado',
        data.status === 'APPROVED' ? `${name} agora faz parte do grupo.` : `${name} foi avisado de que o pedido não foi aprovado.`,
      );
    },
    onError: (error: any, { requestId }) => {
      const message: string = error?.response?.data?.error ?? '';
      // Outro admin já respondeu: só tira os botões.
      if (message.includes('já foi respondido')) markAnswered(requestId);
      refresh();
      Alert.alert('Não foi possível responder', message || 'Tente de novo em instantes.');
    },
  });

  const respond = useCallback(
    (item: Notification, approve: boolean) => {
      if (!item.referenceId) return;
      // O corpo começa com o nome: "Fulano quer entrar no Grupo pelo link de convite."
      const name = item.body.split(' quer entrar')[0] || 'O atleta';
      mutation.mutate({ requestId: item.referenceId, approve, name });
    },
    [mutation],
  );

  return { respond, isPending: mutation.isPending };
}
