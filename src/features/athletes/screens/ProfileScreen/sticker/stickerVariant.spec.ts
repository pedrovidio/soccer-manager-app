import { stickerVariant } from './stickerVariant';

const NOW = new Date('2026-11-25T12:00:00Z').getTime();

describe('stickerVariant', () => {
  it('uses the album sticker for free athletes', () => {
    expect(stickerVariant('FREE', null, NOW)).toBe('album');
    expect(stickerVariant(undefined, undefined, NOW)).toBe('album');
  });

  it('uses the shine sticker for premium without expiration', () => {
    expect(stickerVariant('PREMIUM', null, NOW)).toBe('shine');
  });

  it('uses the shine sticker while premium is valid', () => {
    expect(stickerVariant('PREMIUM', '2026-12-25T12:00:00Z', NOW)).toBe('shine');
  });

  it('falls back to the album sticker when premium expired', () => {
    expect(stickerVariant('PREMIUM', '2026-11-25T11:59:59Z', NOW)).toBe('album');
  });

  it('falls back to the album sticker when the expiration date is invalid', () => {
    expect(stickerVariant('PREMIUM', 'not-a-date', NOW)).toBe('album');
  });
});
