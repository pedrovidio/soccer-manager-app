import { readPendingInvite } from '@features/groups/inviteLink/pendingInvite';
import { startOnboarding } from './onboardingStore';

/**
 * Para onde vai quem acabou de criar a conta. Quem chegou por um link de convite
 * volta para o convite (o layout cuida disso); os demais veem as boas-vindas.
 */
export async function routeAfterSignUp(athleteId: string, replace: (href: string) => void) {
  const invite = await readPendingInvite();
  if (invite) { replace('/'); return; }
  startOnboarding(athleteId);
  replace('/onboarding');
}
