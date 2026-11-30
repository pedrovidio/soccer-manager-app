import { photoFormat } from './athletePhoto';

describe('photoFormat', () => {
  it('uses the sticker when the athlete took the photo in the app', () => {
    expect(photoFormat('/gallery.jpg', '/cutout.png')).toBe('sticker');
    expect(photoFormat(null, '/cutout.png')).toBe('sticker');
  });

  it('uses the normal photo when it came from the gallery', () => {
    expect(photoFormat('/gallery.jpg', null)).toBe('photo');
  });

  it('uses the sticker with the silhouette when there is no photo', () => {
    expect(photoFormat(null, null)).toBe('sticker');
    expect(photoFormat(undefined, undefined)).toBe('sticker');
  });
});
