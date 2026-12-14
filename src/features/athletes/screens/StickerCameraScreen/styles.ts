import { StyleSheet } from 'react-native';
import { Arena, Radius, Spacing } from '@ui/tokens/theme';

export const s = StyleSheet.create({
  /* Câmera: sempre escura, como a câmera do celular */
  cam: { flex: 1, backgroundColor: '#000' },
  camTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingTop: 18, paddingBottom: 10 },
  camIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  camIconGhost: { width: 40, height: 40 },
  camTitle: { color: '#fff', fontSize: 15, fontWeight: '900' },
  view: { width: '100%', aspectRatio: 3 / 4, maxHeight: '68%', alignSelf: 'center', overflow: 'hidden', backgroundColor: '#0B1210' },
  hint: { position: 'absolute', bottom: 14, alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.r999, backgroundColor: 'rgba(3,8,7,0.72)' },
  hintText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  processing: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: 'rgba(3,8,7,0.55)' },
  processingText: { color: Arena.neon, fontSize: 14, fontWeight: '800', textAlign: 'center', paddingHorizontal: 24 },
  noCamera: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 28 },
  noCameraText: { color: 'rgba(255,255,255,0.8)', fontSize: 13, lineHeight: 19, textAlign: 'center' },
  tips: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 12, paddingTop: 12, paddingHorizontal: 10 },
  tip: { color: 'rgba(255,255,255,0.75)', fontSize: 11, fontWeight: '700' },
  modelNote: { color: '#FBBF24', fontSize: 11, fontWeight: '700', textAlign: 'center', marginTop: 8 },
  error: { color: '#F87171', fontSize: 13, fontWeight: '700', textAlign: 'center', paddingHorizontal: 20, paddingTop: 12 },
  bar: { marginTop: 'auto', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 28, paddingTop: 14, paddingBottom: 30, minHeight: 110 },
  side: { width: 76, alignItems: 'center', gap: 4 },
  sideText: { color: 'rgba(255,255,255,0.75)', fontSize: 10, fontWeight: '800', textAlign: 'center' },
  shutter: { width: 74, height: 74, borderRadius: 37, borderWidth: 4, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#fff' },
  disabled: { opacity: 0.4 },

  /* Revisão: segue o tema do app */
  safe: { flex: 1, backgroundColor: Arena.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Arena.line, backgroundColor: Arena.graphiteElevated },
  iconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: Arena.cardSoft, borderWidth: 1, borderColor: Arena.line },
  headerBody: { flex: 1 },
  title: { fontSize: 15, fontWeight: '800', color: Arena.text },
  subtitle: { fontSize: 11, color: Arena.textMuted },
  reviewBody: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: 40 },
  note: { fontSize: 12, lineHeight: 17, color: Arena.textMuted, textAlign: 'center' },
  primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 50, borderRadius: Radius.r12, backgroundColor: Arena.neon },
  primaryText: { fontSize: 15, fontWeight: '900', color: Arena.buttonLabelPrimary },
  secondaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 46, borderRadius: Radius.r12, borderWidth: 1, borderColor: Arena.line, backgroundColor: Arena.cardSoft },
  secondaryText: { fontSize: 14, fontWeight: '800', color: Arena.text },
});
