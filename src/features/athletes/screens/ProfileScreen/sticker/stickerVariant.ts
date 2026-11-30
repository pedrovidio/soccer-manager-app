export type StickerVariant = 'album' | 'shine';

/**
 * Regra da figurinha do perfil:
 * - Premium ativo (plano PREMIUM sem validade ou com validade no futuro) -> figurinha brilhante.
 * - Qualquer outro caso (Free, Premium vencido, data inválida) -> figurinha de álbum.
 * Mesma regra de validade usada em usePremium.
 */
export function isPremiumActive(
  plan: 'FREE' | 'PREMIUM' | null | undefined,
  planExpiresAt: string | null | undefined,
  now: number = Date.now(),
): boolean {
  if (plan !== 'PREMIUM') return false;
  if (!planExpiresAt) return true;
  const expiresAt = new Date(planExpiresAt).getTime();
  return Number.isFinite(expiresAt) && now < expiresAt;
}

export function stickerVariant(
  plan: 'FREE' | 'PREMIUM' | null | undefined,
  planExpiresAt: string | null | undefined,
  now: number = Date.now(),
): StickerVariant {
  return isPremiumActive(plan, planExpiresAt, now) ? 'shine' : 'album';
}
