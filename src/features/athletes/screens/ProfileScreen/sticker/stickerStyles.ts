import { Platform, StyleSheet, ViewStyle } from 'react-native';

/* A figurinha é um objeto "de papel": as cores são fixas e não mudam com o tema claro/escuro. */

/** Gradientes CSS só existem no navegador (PWA); no app nativo fica a cor sólida. */
const webBackground = (css: string): ViewStyle => (Platform.OS === 'web' ? ({ backgroundImage: css } as unknown as ViewStyle) : {});

export const STICKER_STATUS: Record<string, { color: string }> = {
  Ativo: { color: '#1F9D55' },
  Lesionado: { color: '#B45309' },
  Inadimplente: { color: '#B91C1C' },
};

export const stickerStyles = StyleSheet.create({
  wrap: { width: '100%', alignItems: 'center', gap: 10, paddingTop: 8, paddingBottom: 4 },
  editBtn: { position: 'absolute', top: 0, right: 0, zIndex: 3, width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(12,21,24,0.85)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' },

  /* foto / silhueta */
  photoImage: { position: 'absolute', left: 0, right: 0, bottom: 0, width: '100%', aspectRatio: 1 },
  silhouette: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  silHead: { width: 54, height: 62, borderRadius: 28, backgroundColor: '#C98E68', borderTopWidth: 14, borderTopColor: '#2B1C14' },
  silNeck: { width: 20, height: 14, backgroundColor: '#C98E68', marginTop: -4 },
  silJersey: { width: 150, height: 52, borderTopLeftRadius: 60, borderTopRightRadius: 60, alignItems: 'center', marginTop: -4 },
  silCollar: { width: 0, height: 0, borderLeftWidth: 14, borderRightWidth: 14, borderTopWidth: 18, borderLeftColor: 'transparent', borderRightColor: 'transparent' },

  /* ===== Álbum ===== */
  albumPaper: { width: 232, padding: 9, borderRadius: 10, backgroundColor: '#F4EAD0', transform: [{ rotate: '-1.6deg' }], shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  albumHead: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 2, paddingBottom: 7 },
  albumNo: { minWidth: 28, height: 22, paddingHorizontal: 5, borderRadius: 6, backgroundColor: '#0B2A1A', alignItems: 'center', justifyContent: 'center' },
  albumNoText: { color: '#F4EAD0', fontSize: 13, fontWeight: '900' },
  albumBrand: { flex: 1, fontSize: 10, fontWeight: '900', letterSpacing: 0.8, textTransform: 'uppercase', color: '#3B4A3E' },
  albumPhoto: { height: 196, borderRadius: 6, overflow: 'hidden', borderWidth: 2, borderColor: '#0B2A1A', backgroundColor: '#2E7D32' },
  albumPhotoGlow: { position: 'absolute', top: -60, left: -30, right: -30, height: 200, borderRadius: 120, backgroundColor: 'rgba(143,209,106,0.55)' },
  albumOvr: { position: 'absolute', top: 8, left: 8, width: 46, height: 50, borderTopLeftRadius: 8, borderTopRightRadius: 8, borderBottomLeftRadius: 23, borderBottomRightRadius: 23, backgroundColor: '#0B2A1A', alignItems: 'center', justifyContent: 'center' },
  albumOvrNum: { color: '#D7FF45', fontSize: 22, fontWeight: '900', lineHeight: 24 },
  albumOvrLbl: { color: '#D7FF45', fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  albumStamp: { position: 'absolute', top: 12, right: 8, transform: [{ rotate: '10deg' }], paddingHorizontal: 8, paddingVertical: 3, borderWidth: 2, borderRadius: 6, backgroundColor: 'rgba(244,234,208,0.92)' },
  albumStampText: { fontSize: 10, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase' },
  albumRibbon: { marginTop: -14, marginHorizontal: -4, paddingVertical: 8, paddingHorizontal: 10, backgroundColor: '#0B2A1A', borderRadius: 4, borderBottomWidth: 3, borderBottomColor: '#D7FF45' },
  albumRibbonText: { color: '#F4EAD0', textAlign: 'center', fontSize: 17, fontWeight: '900', letterSpacing: 0.6, textTransform: 'uppercase' },
  albumFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingTop: 9, paddingBottom: 2 },
  albumFootText: { fontSize: 11, fontWeight: '800', color: '#3B4A3E', textTransform: 'uppercase', letterSpacing: 0.4 },
  albumDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#1F9D55' },
  freeTag: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', backgroundColor: 'rgba(12,21,24,0.6)' },
  freeTagText: { fontSize: 12, fontWeight: '800', color: 'rgba(248,250,252,0.7)' },

  /* ===== Brilhante ===== */
  shineFrame: { width: 236, padding: 4, borderRadius: 20, backgroundColor: '#C9962B', borderWidth: 1.5, borderColor: '#FFF3B0', shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 15, shadowOffset: { width: 0, height: 12 }, elevation: 10 },
  shineInner: { overflow: 'hidden', borderRadius: 16, paddingHorizontal: 12, paddingTop: 12, paddingBottom: 14, backgroundColor: '#0D1C19', borderWidth: 1, borderColor: 'rgba(255,248,214,0.6)',
    ...webBackground('radial-gradient(90% 60% at 50% 30%, rgba(215,255,69,.28), transparent 70%), linear-gradient(160deg, #18302A, #06100F 70%)') },
  shineStripes: { ...StyleSheet.absoluteFillObject, ...webBackground('repeating-linear-gradient(60deg, rgba(255,255,255,.04) 0 2px, transparent 2px 9px)') },
  shineCorner: { position: 'absolute', top: 12, left: 14, zIndex: 2, alignItems: 'center' },
  shineOvr: { fontSize: 34, fontWeight: '900', color: '#D7FF45', lineHeight: 36 },
  shinePos: { fontSize: 13, fontWeight: '900', letterSpacing: 0.8, color: '#F8FAFC', marginTop: 2 },
  shineTier: { position: 'absolute', top: 14, right: 14, zIndex: 2, flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: '#E3B341' },
  shineTierText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.8, textTransform: 'uppercase', color: '#3A2A00' },
  /* Sobe até a borda de cima da figurinha e corta reto embaixo, como no protótipo. */
  shinePhoto: { height: 182, marginTop: -12, marginBottom: 6, overflow: 'hidden' },
  shineName: { alignItems: 'center' },
  shineFirst: { fontSize: 12, fontWeight: '700', letterSpacing: 1.6, textTransform: 'uppercase', color: 'rgba(248,250,252,0.65)' },
  shineRest: { fontSize: 22, fontWeight: '900', textTransform: 'uppercase', color: '#F8FAFC', lineHeight: 24 },
  shineNums: { flexDirection: 'row', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(215,255,69,0.3)' },
  shineNum: { flex: 1, alignItems: 'center' },
  shineNumDivider: { borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.1)' },
  shineNumValue: { fontSize: 17, fontWeight: '900', color: '#F8FAFC' },
  shineNumLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 0.8, textTransform: 'uppercase', color: 'rgba(248,250,252,0.55)' },
  shineAlert: { marginTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, padding: 5, borderRadius: 8, backgroundColor: 'rgba(239,68,68,0.2)' },
  shineAlertText: { fontSize: 11, fontWeight: '900', letterSpacing: 0.6, textTransform: 'uppercase', color: '#FCA5A5' },
  glare: { position: 'absolute', top: -80, bottom: -80, left: '35%', width: 46, backgroundColor: 'rgba(255,255,255,0.13)' },
});
