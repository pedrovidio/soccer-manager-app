export type PhotoFormat = 'sticker' | 'photo';

/**
 * Formato da foto do atleta em todo o app:
 * - figurinha: quando ele tirou a foto pelo app (recorte sem fundo) ou quando não tem foto nenhuma (silhueta);
 * - foto normal: quando a foto veio da galeria.
 */
export function photoFormat(photoUrl?: string | null, stickerPhotoUrl?: string | null): PhotoFormat {
  if (stickerPhotoUrl) return 'sticker';
  return photoUrl ? 'photo' : 'sticker';
}
