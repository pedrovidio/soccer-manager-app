import React, { memo } from 'react';
import { Notification } from '@features/notifications/types';
import { useRespondJoinRequest } from '../../hooks/useRespondJoinRequest';
import { InviteActions, SpotApplicationActions } from './NotificationActions';
import { isActionableInvite, isActionableJoinRequest, isActionableSpotApplication } from './notificationUtils';

export type NotificationResponders = {
  onRespondInvite: (notificationId: string, inviteId: string, accept: boolean) => void;
  respondInvitePending: boolean;
  onRespondSpotApplication?: (applicationId: string, accept: boolean) => void;
  respondSpotApplicationPending?: boolean;
  /** Atleta com pendência financeira não aceita convite de partida. */
  blockMatchAccept?: boolean;
};

/**
 * Botões de resposta de uma notificação: Aceitar/Recusar (convite de grupo ou partida) ou
 * Aprovar/Recusar (pedido para entrar no grupo, candidatura de avulso). Usado na folha do
 * sininho e no card "Resolver antes da bola rolar".
 */
function NotificationItemActionsComponent({
  item,
  onRespondInvite,
  respondInvitePending,
  onRespondSpotApplication,
  respondSpotApplicationPending,
  blockMatchAccept,
}: NotificationResponders & { item: Notification }) {
  const joinRequest = useRespondJoinRequest();
  const referenceId = item.referenceId;
  if (!referenceId) return null;

  if (isActionableInvite(item)) {
    return (
      <InviteActions
        isAcceptBlocked={blockMatchAccept && item.type === 'MATCH_INVITE'}
        isPending={respondInvitePending}
        onAccept={() => onRespondInvite(item.id, referenceId, true)}
        onDecline={() => onRespondInvite(item.id, referenceId, false)}
      />
    );
  }

  if (isActionableJoinRequest(item)) {
    return (
      <SpotApplicationActions
        isPending={joinRequest.isPending}
        onApprove={() => joinRequest.respond(item, true)}
        onDecline={() => joinRequest.respond(item, false)}
      />
    );
  }

  if (isActionableSpotApplication(item) && onRespondSpotApplication) {
    return (
      <SpotApplicationActions
        isPending={respondSpotApplicationPending}
        onApprove={() => onRespondSpotApplication(referenceId, true)}
        onDecline={() => onRespondSpotApplication(referenceId, false)}
      />
    );
  }

  return null;
}

export const NotificationItemActions = memo(NotificationItemActionsComponent);
