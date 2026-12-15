import { featuredPromotionState } from './featuredPromotion';

const now = new Date('2026-12-15T12:00:00Z');
const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
const hoursFrom = (base: Date, h: number) => new Date(base.getTime() + h * 60 * 60 * 1000);

describe('featuredPromotionState', () => {
  it('Free que nunca usou pode ativar', () => {
    expect(featuredPromotionState({ plan: 'FREE', now })).toMatchObject({ show: true, canPromote: true, isCurrentlyFeatured: false });
  });

  it('nas 24h do destaque mostra até quando vai', () => {
    const last = hoursFrom(now, -3);
    const st = featuredPromotionState({ plan: 'PREMIUM', planExpiresAt: hoursFrom(last, 24), lastFeaturedAt: last, now });
    expect(st).toMatchObject({ show: true, canPromote: false, isCurrentlyFeatured: true });
    expect(st.featuredUntil?.toISOString()).toBe(hoursFrom(last, 24).toISOString());
  });

  it('depois das 24h, espera completar 30 dias', () => {
    const st = featuredPromotionState({ plan: 'FREE', lastFeaturedAt: daysAgo(10), now });
    expect(st).toMatchObject({ show: true, canPromote: false, isCurrentlyFeatured: false, daysUntilNextPromotion: 20 });
    expect(featuredPromotionState({ plan: 'FREE', lastFeaturedAt: daysAgo(30), now }).canPromote).toBe(true);
  });

  it('Premium pago não vê o card, com ou sem data de fim', () => {
    expect(featuredPromotionState({ plan: 'PREMIUM', planExpiresAt: hoursFrom(now, 24 * 20), now }).show).toBe(false);
    expect(featuredPromotionState({ plan: 'PREMIUM', planExpiresAt: null, now }).show).toBe(false);
    // Premium pago que já usou o destaque antes, quando era Free
    expect(featuredPromotionState({ plan: 'PREMIUM', planExpiresAt: hoursFrom(now, 24 * 20), lastFeaturedAt: daysAgo(40), now }).show).toBe(false);
  });

  it('Premium vencido que ainda não voltou para Free conta como Free', () => {
    expect(featuredPromotionState({ plan: 'PREMIUM', planExpiresAt: hoursFrom(now, -1), now })).toMatchObject({ show: true, canPromote: true });
  });
});
