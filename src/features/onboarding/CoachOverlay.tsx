import React, { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Arena, Radius } from '@ui/tokens/theme';
import { getCoachTarget } from './CoachTarget';
import type { GuideMark } from './guide';

type Rect = { x: number; y: number; w: number; h: number };
const PAD = 6;
const DIM = 'rgba(2,6,5,0.68)';

type Props = {
  mark: GuideMark;
  /** "Passo 1 de 3" ou "Dica 1 de 2" */
  head: string;
  kind: 'tour' | 'tip';
  primaryLabel?: string;
  onPrimary?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
};

/**
 * Destaque com balão. Mede o elemento marcado (CoachTarget) e escurece o resto da tela.
 * Em marca "tap" o buraco deixa tocar no elemento; sem o elemento visível, só o balão aparece.
 */
export function CoachOverlay({ mark, head, kind, primaryLabel, onPrimary, secondaryLabel, onSecondary }: Props) {
  const rootRef = useRef<View>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const [bubbleH, setBubbleH] = useState(0);

  useEffect(() => {
    let alive = true;
    setRect(null);
    const measure = () => {
      const root = rootRef.current;
      if (!root) return;
      root.measureInWindow((rx, ry, _rw, rh) => {
        if (!alive) return;
        const target = mark.target ? getCoachTarget(mark.target) : null;
        if (!target) { setRect(null); return; }
        target.measureInWindow((x, y, w, h) => {
          if (!alive) return;
          const r = { x: x - rx - PAD, y: y - ry - PAD, w: w + PAD * 2, h: h + PAD * 2 };
          const visible = w > 0 && h > 0 && r.y >= -PAD && r.y + r.h <= rh + PAD;
          setRect((prev) => (!visible ? null : prev && Math.abs(prev.x - r.x) < 1 && Math.abs(prev.y - r.y) < 1 && Math.abs(prev.w - r.w) < 1 && Math.abs(prev.h - r.h) < 1 ? prev : r));
        });
      });
    };
    measure();
    const id = setInterval(measure, 350); // acompanha rolagem, teclado e animações
    return () => { alive = false; clearInterval(id); };
  }, [mark.key, mark.target]);

  const onBubbleLayout = (e: LayoutChangeEvent) => setBubbleH(e.nativeEvent.layout.height);

  const H = box?.h ?? 0;
  const W = box?.w ?? 0;
  let bubbleTop: number;
  let arrowUp = true;
  if (rect) {
    const below = rect.y + rect.h + 14 + bubbleH <= H - 8 || rect.y < H / 2;
    arrowUp = below;
    bubbleTop = below ? Math.min(rect.y + rect.h + 14, H - bubbleH - 8) : Math.max(8, rect.y - bubbleH - 14);
  } else {
    bubbleTop = mark.tap ? H - bubbleH - 16 : (H - bubbleH) / 2;
  }
  const arrowLeft = rect ? Math.min(Math.max(rect.x + rect.w / 2, 30), W - 30) - 12 - 7 : 0;
  const blocking = !(mark.tap && !rect); // marca de toque sem o elemento à vista não bloqueia a tela

  return (
    <View
      ref={rootRef}
      style={StyleSheet.absoluteFill}
      pointerEvents="box-none"
      collapsable={false}
      onLayout={(e) => { const { width, height } = e.nativeEvent.layout; setBox((b) => (b && b.w === width && b.h === height ? b : { w: width, h: height })); }}
    >
      {box && blocking ? (
        rect ? (
          <>
            <View style={[s.dim, { left: 0, right: 0, top: 0, height: Math.max(0, rect.y) }]} />
            <View style={[s.dim, { left: 0, right: 0, top: rect.y + rect.h, bottom: 0 }]} />
            <View style={[s.dim, { left: 0, top: rect.y, width: Math.max(0, rect.x), height: rect.h }]} />
            <View style={[s.dim, { left: rect.x + rect.w, right: 0, top: rect.y, height: rect.h }]} />
            {!mark.tap ? <View style={[s.block, { left: rect.x, top: rect.y, width: rect.w, height: rect.h }]} /> : null}
          </>
        ) : (
          <View style={[s.dim, StyleSheet.absoluteFill]} />
        )
      ) : null}
      {rect ? <View pointerEvents="none" style={[s.ring, { left: rect.x, top: rect.y, width: rect.w, height: rect.h }]} /> : null}

      {box ? (
        <View onLayout={onBubbleLayout} style={[s.bubble, { top: bubbleTop, opacity: bubbleH ? 1 : 0 }]}>
          {rect ? <View style={[s.arrow, arrowUp ? s.arrowUp : s.arrowDown, { left: arrowLeft }]} /> : null}
          <View style={s.headRow}>
            <Ionicons name={kind === 'tip' ? 'bulb-outline' : 'footsteps-outline'} size={13} color={kind === 'tip' ? Arena.warning : Arena.neon} />
            <Text style={[s.head, kind === 'tip' && s.headTip]}>{head}</Text>
          </View>
          <Text style={s.title}>{mark.title}</Text>
          <Text style={s.text}>{mark.text}</Text>
          {mark.tap && rect ? (
            <View style={s.tapRow}><Ionicons name="hand-left-outline" size={14} color={Arena.neon} /><Text style={s.tapText}>Toque no destaque</Text></View>
          ) : null}
          <View style={s.actions}>
            {secondaryLabel ? (
              <Pressable onPress={onSecondary} hitSlop={8} accessibilityRole="button"><Text style={s.secondary}>{secondaryLabel}</Text></Pressable>
            ) : <View />}
            {primaryLabel ? (
              <Pressable style={s.primary} onPress={onPrimary} accessibilityRole="button"><Text style={s.primaryText}>{primaryLabel}</Text></Pressable>
            ) : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  dim: { position: 'absolute', backgroundColor: DIM },
  block: { position: 'absolute' },
  ring: { position: 'absolute', borderRadius: 14, borderWidth: 2, borderColor: Arena.neon },
  bubble: {
    position: 'absolute', left: 12, right: 12, paddingHorizontal: 14, paddingTop: 13, paddingBottom: 10,
    borderRadius: Radius.r16, backgroundColor: Arena.graphiteElevated, borderWidth: 1, borderColor: Arena.neonBorder,
    shadowColor: '#000', shadowOpacity: 0.45, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 12,
  },
  arrow: { position: 'absolute', width: 14, height: 14, backgroundColor: Arena.graphiteElevated, borderColor: Arena.neonBorder, transform: [{ rotate: '45deg' }] },
  arrowUp: { top: -8, borderLeftWidth: 1, borderTopWidth: 1 },
  arrowDown: { bottom: -8, borderRightWidth: 1, borderBottomWidth: 1 },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  head: { fontSize: 10.5, fontWeight: '900', letterSpacing: 0.8, textTransform: 'uppercase', color: Arena.neon },
  headTip: { color: Arena.warning },
  title: { marginTop: 5, fontSize: 15, fontWeight: '900', color: Arena.text },
  text: { marginTop: 4, fontSize: 13, lineHeight: 18, color: Arena.textMuted },
  tapRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  tapText: { fontSize: 12, fontWeight: '800', color: Arena.neon },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 8 },
  secondary: { paddingVertical: 6, fontSize: 12, fontWeight: '700', color: Arena.textSubtle },
  primary: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: Radius.r999, backgroundColor: Arena.neon },
  primaryText: { fontSize: 13, fontWeight: '900', color: Arena.buttonLabelPrimary },
});
