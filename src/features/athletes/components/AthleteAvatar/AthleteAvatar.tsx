import React, { memo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getFullImageUrl } from '@lib/imageUrl';
import { Arena } from '@ui/tokens/theme';
import { photoFormat } from '@features/athletes/utils/athletePhoto';

type Props = {
  /** sm: barra de baixo e listas pequenas · md: ranking e times da partida */
  size: 'sm' | 'md';
  name: string;
  photoUrl?: string | null;
  stickerPhotoUrl?: string | null;
  isPremium?: boolean;
  /** Mostra o OVR na mini figurinha (só no tamanho md). */
  overall?: number;
  /** Destaque de "selecionado" (ex.: aba ativa). */
  active?: boolean;
};

const PAPER = '#F4EAD0';
const INK = '#0B2A1A';
const GOLD = '#E3B341';
const GOLD_DARK = '#C9962B';
const NIGHT = '#0D1C19';

/** Foto do atleta: figurinha (recorte ou silhueta) ou foto normal da galeria. */
function AthleteAvatarComponent({ size, name, photoUrl, stickerPhotoUrl, isPremium = false, overall, active = false }: Props) {
  const format = photoFormat(photoUrl, stickerPhotoUrl);
  const label = `Foto de ${name}`;

  if (format === 'photo') {
    const uri = getFullImageUrl(photoUrl);
    return (
      <View style={[s.photo, s[`photo_${size}`], isPremium && s.photoPremium, active && s.active]}>
        <Image accessibilityLabel={label} source={{ uri: uri ?? undefined }} style={[s.fill, s.round]} />
        {isPremium && size === 'md' ? (
          <View style={s.star}><Ionicons name="star" size={8} color="#3A2A00" /></View>
        ) : null}
      </View>
    );
  }

  const cutout = getFullImageUrl(stickerPhotoUrl);
  const body = cutout ? (
    <Image accessibilityLabel={label} source={{ uri: cutout }} style={s.cutout} resizeMode={size === 'sm' ? 'cover' : 'contain'} />
  ) : (
    <MiniSilhouette size={size === 'sm' ? 24 : 38} accessibilityLabel={label} />
  );

  if (size === 'sm') {
    return (
      <View style={[s.stickerSm, isPremium ? s.stickerSmPremium : s.stickerSmFree, active && s.active]}>
        {body}
      </View>
    );
  }

  return (
    <View style={[s.stickerMd, isPremium ? s.stickerMdPremium : s.stickerMdFree]}>
      <View style={[s.window, isPremium ? s.windowPremium : s.windowFree]}>{body}</View>
      {overall !== undefined ? (
        <View style={[s.ovr, isPremium && s.ovrPremium]}>
          <Text style={[s.ovrText, isPremium && s.ovrTextPremium]}>{overall}</Text>
        </View>
      ) : null}
    </View>
  );
}

export const AthleteAvatar = memo(AthleteAvatarComponent);

/** Silhueta de jogador para quem ainda não tem foto. */
function MiniSilhouette({ size, accessibilityLabel }: { size: number; accessibilityLabel: string }) {
  const head = size * 0.42;
  return (
    <View accessible accessibilityLabel={accessibilityLabel} style={[s.silhouette, { width: size }]}>
      <View style={{ width: head, height: head * 1.12, borderRadius: head / 2, backgroundColor: '#C98E68', borderTopWidth: head * 0.24, borderTopColor: '#2B1C14' }} />
      <View style={{ width: size * 0.92, height: size * 0.36, marginTop: -size * 0.04, borderTopLeftRadius: size * 0.46, borderTopRightRadius: size * 0.46, backgroundColor: '#1F9D55' }} />
    </View>
  );
}

const s = StyleSheet.create({
  fill: { width: '100%', height: '100%' },
  round: { borderRadius: 999 },
  active: { borderColor: Arena.neon },

  /* foto normal (galeria) */
  photo: { borderRadius: 999, overflow: 'visible', backgroundColor: Arena.cardSoft, borderWidth: 1, borderColor: Arena.line },
  photo_sm: { width: 24, height: 24 },
  photo_md: { width: 44, height: 44 },
  photoPremium: { borderWidth: 2, borderColor: GOLD },
  star: { position: 'absolute', right: -3, bottom: -3, width: 16, height: 16, borderRadius: 8, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: NIGHT },

  /* figurinha pequena: só a cabeça com a borda da figurinha */
  stickerSm: { width: 24, height: 24, borderRadius: 12, overflow: 'hidden', borderWidth: 1.5, alignItems: 'center', justifyContent: 'flex-end' },
  stickerSmFree: { backgroundColor: '#2E7D32', borderColor: PAPER },
  stickerSmPremium: { backgroundColor: '#18302A', borderColor: GOLD },

  /* mini figurinha: moldura + janela da foto + OVR */
  stickerMd: { width: 44, height: 56, borderRadius: 6, padding: 3, borderWidth: 1.5 },
  stickerMdFree: { backgroundColor: PAPER, borderColor: INK, transform: [{ rotate: '-2deg' }] },
  stickerMdPremium: { backgroundColor: NIGHT, borderColor: GOLD_DARK },
  window: { flex: 1, borderRadius: 4, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' },
  windowFree: { backgroundColor: '#2E7D32' },
  windowPremium: { backgroundColor: '#18302A' },
  cutout: { position: 'absolute', left: 0, right: 0, bottom: 0, top: 0 },
  silhouette: { alignItems: 'center' },
  ovr: { position: 'absolute', top: -5, left: -5, minWidth: 18, height: 16, paddingHorizontal: 3, borderRadius: 4, backgroundColor: INK, alignItems: 'center', justifyContent: 'center' },
  ovrPremium: { backgroundColor: GOLD },
  ovrText: { fontSize: 9, fontWeight: '900', color: '#D7FF45' },
  ovrTextPremium: { color: '#3A2A00' },
});
