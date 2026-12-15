import { StyleSheet } from 'react-native';
import { Arena, Radius, Spacing } from '@ui/tokens/theme';

export const DOT = 24;

/** Verde e Preto: as mesmas cores em tema claro e escuro, porque a quadra é sempre gramado escuro. */
export const TEAM_COLORS = {
  home: { bg: '#22C55E', text: '#052E16', ring: 'rgba(255,255,255,0.9)' },
  away: { bg: '#0B0F10', text: '#FFFFFF', ring: 'rgba(255,255,255,0.9)' },
  bench: { bg: '#4B5A53', text: '#FFFFFF', ring: 'rgba(255,255,255,0.5)' },
} as const;

const LINE = 'rgba(244, 247, 242, 0.4)';

export const s = StyleSheet.create({
  lead: { fontSize: 14, lineHeight: 20, color: Arena.textMuted, marginBottom: Spacing.md },
  box: { gap: Spacing.md, padding: Spacing.md, borderRadius: 20, backgroundColor: Arena.card, borderWidth: 1, borderColor: Arena.line },

  pitch: { width: '100%', aspectRatio: 1.6, borderRadius: Radius.r12, overflow: 'hidden', backgroundColor: '#12301F' },
  stripe: { position: 'absolute', top: 0, bottom: 0, width: '12.5%' },
  lineOuter: { position: 'absolute', left: '2.5%', right: '2.5%', top: '4%', bottom: '4%', borderWidth: 1.5, borderColor: LINE, borderRadius: 2 },
  lineHalf: { position: 'absolute', left: '50%', top: '4%', bottom: '4%', width: 1.5, marginLeft: -0.75, backgroundColor: LINE },
  lineCircle: { position: 'absolute', left: '50%', top: '50%', borderRadius: 999, borderWidth: 1.5, borderColor: LINE },
  lineBox: { position: 'absolute', top: '28%', height: '44%', width: '13.75%', borderWidth: 1.5, borderColor: LINE },
  lineSmallBox: { position: 'absolute', top: '40%', height: '20%', width: '5%', borderWidth: 1.5, borderColor: LINE },

  dot: {
    position: 'absolute', left: 0, top: 0, width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, elevation: 3,
  },
  dotText: { fontSize: 8, fontWeight: '900' },
  dotKeeper: { position: 'absolute', left: -5, top: -5, right: -5, bottom: -5, borderRadius: 999, borderWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.55)' },
  hiredKeeper: { position: 'absolute', width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#FBBF24', backgroundColor: 'rgba(7,17,13,0.55)', alignItems: 'center', justifyContent: 'center' },
  dotMe: { position: 'absolute', left: -4, top: -4, right: -4, bottom: -4, borderRadius: 999, borderWidth: 2, borderColor: '#D7FF45' },
  benchTag: { position: 'absolute', bottom: 8, alignSelf: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.r999, backgroundColor: 'rgba(7,17,13,0.65)' },
  benchTagText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },

  cards: { flexDirection: 'row', gap: Spacing.sm },
  card: { flex: 1, minWidth: 0, padding: 10, borderRadius: 14, backgroundColor: Arena.cardSoft, borderWidth: 1, borderColor: Arena.line },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6, gap: 4 },
  cardName: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  cardDot: { width: 10, height: 10, borderRadius: 5 },
  cardTitle: { fontSize: 16, fontWeight: '900', color: Arena.text, textTransform: 'uppercase', flexShrink: 1 },
  cardSmall: { fontSize: 9, fontWeight: '800', color: Arena.textSubtle, textTransform: 'uppercase' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 4, paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: Arena.line, borderStyle: 'dashed' },
  rowLast: { borderBottomWidth: 0 },
  rowName: { flex: 1, minWidth: 0, fontSize: 11, fontWeight: '800', color: Arena.text },
  rowMe: { color: Arena.neon },
  rowHired: { color: Arena.warning },
  rowMeta: { fontSize: 10, fontWeight: '800', color: Arena.textSubtle },
  wait: { fontSize: 11, fontWeight: '700', color: Arena.textSubtle, paddingVertical: 4 },
  avg: { marginTop: 6, fontSize: 32, fontWeight: '900', letterSpacing: -1 },

  why: { fontSize: 12, lineHeight: 17, color: Arena.textMuted },
  actions: { gap: Spacing.sm },
  primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 48, borderRadius: Radius.r12, backgroundColor: Arena.neon },
  primaryText: { fontSize: 15, fontWeight: '900', color: Arena.buttonLabelPrimary },
  secondaryRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  secondaryBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 40, borderRadius: Radius.r12, borderWidth: 1, borderColor: Arena.line, backgroundColor: Arena.cardSoft },
  secondaryText: { fontSize: 13, fontWeight: '800', color: Arena.text },
  linkBtn: { paddingVertical: 4, borderBottomWidth: 2, borderBottomColor: Arena.neon },
  linkText: { fontSize: 13, fontWeight: '800', color: Arena.text },
  note: { fontSize: 12, color: Arena.textSubtle, textAlign: 'center' },
  disabled: { opacity: 0.5 },
});
