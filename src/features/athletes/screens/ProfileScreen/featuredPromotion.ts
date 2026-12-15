/**
 * Destaque do perfil: quem é Free assiste a um anúncio e ganha 24h de Premium,
 * uma vez a cada 30 dias. Quem já tem Premium pago não vê o card.
 */
export const FEATURED_COOLDOWN_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

export interface FeaturedPromotionState {
  /** Mostrar o card "Destaque" (escondido para Premium pago). */
  show: boolean;
  /** Pode ativar agora. */
  canPromote: boolean;
  /** Está nas 24h do destaque. */
  isCurrentlyFeatured: boolean;
  /** Fim das 24h do destaque em andamento. */
  featuredUntil: Date | null;
  nextPromotionDate: Date | null;
  daysUntilNextPromotion: number;
}

export function featuredPromotionState(input: {
  plan?: string | null;
  planExpiresAt?: string | Date | null;
  lastFeaturedAt?: string | Date | null;
  now?: Date;
}): FeaturedPromotionState {
  const now = input.now ?? new Date();
  const expires = input.planExpiresAt ? new Date(input.planExpiresAt) : null;
  const last = input.lastFeaturedAt ? new Date(input.lastFeaturedAt) : null;

  const premiumActive = input.plan === 'PREMIUM' && (!expires || expires > now);
  // Premium que veio do destaque: termina 24h depois da ativação.
  const fromFeatured = premiumActive && !!expires && !!last && Math.abs(expires.getTime() - last.getTime() - DAY_MS) < HOUR_MS;

  const nextPromotionDate = last ? new Date(last.getTime() + FEATURED_COOLDOWN_DAYS * DAY_MS) : null;
  const waiting = !!nextPromotionDate && now < nextPromotionDate;

  return {
    show: !premiumActive || fromFeatured,
    canPromote: !premiumActive && !waiting,
    isCurrentlyFeatured: fromFeatured,
    featuredUntil: fromFeatured ? expires : null,
    nextPromotionDate,
    daysUntilNextPromotion: waiting ? Math.ceil((nextPromotionDate!.getTime() - now.getTime()) / DAY_MS) : 0,
  };
}
