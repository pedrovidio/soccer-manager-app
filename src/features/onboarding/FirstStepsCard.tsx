import React from 'react';
import { Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Arena, Radius } from '@ui/tokens/theme';
import { CoachTarget } from './CoachTarget';
import { STEPS } from './guide';
import { dismissFirstSteps, nextStep, setTour, StepKey, useOnboardingStore } from './onboardingStore';

/** Checklist "Primeiros passos" do Início, enquanto a conta é nova. Segue em ordem. */
export function FirstStepsCard() {
  const router = useRouter();
  const loaded = useOnboardingStore((s) => s.loaded);
  const data = useOnboardingStore((s) => s.data);
  if (!loaded || !data.fresh) return null;

  const next = nextStep(data);
  const doneCount = STEPS.filter((st) => data.done[st.key]).length;

  const go = (key: StepKey) => {
    setTour(true);
    if (key === 'group' || !data.groupId) router.push('/groups/create-group' as any);
    else router.push({ pathname: '/groups/group-home', params: { groupId: data.groupId } } as any);
  };

  return (
    <View style={s.card}>
      <View style={s.head}>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>Primeiros passos</Text>
          <Text style={s.sub}>{doneCount} de 3 feitos</Text>
        </View>
        <View style={s.count}><Text style={s.countText}>{doneCount}/3</Text></View>
      </View>
      {STEPS.map((st, i) => {
        const done = data.done[st.key];
        const isNext = next === st.key;
        const row = (
          <TouchableOpacity
            style={[s.item, isNext && s.itemNext, !isNext && !done && s.itemLocked]}
            disabled={!isNext}
            onPress={() => go(st.key)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityState={{ disabled: !isNext }}
          >
            <View style={[s.tick, isNext && s.tickNext, done && s.tickDone]}>
              {done ? <Ionicons name="checkmark" size={14} color="#fff" /> : <Text style={[s.tickText, isNext && { color: Arena.neon }]}>{i + 1}</Text>}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.itemTitle, done && s.itemTitleDone]}>{st.title}</Text>
              <Text style={s.itemText}>{done ? 'Feito' : st.text}</Text>
            </View>
            {isNext ? <Ionicons name="chevron-forward" size={16} color={Arena.neon} /> : null}
          </TouchableOpacity>
        );
        return isNext ? <CoachTarget key={st.key} id="first-steps-next">{row}</CoachTarget> : <View key={st.key}>{row}</View>;
      })}
      <Pressable onPress={dismissFirstSteps} hitSlop={8} style={s.hide} accessibilityRole="button">
        <Text style={s.hideText}>Ocultar, só quero jogar</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  card: { marginHorizontal: 16, marginTop: 12, marginBottom: 4, padding: 14, borderRadius: Radius.r16, backgroundColor: Arena.card, borderWidth: 1, borderColor: Arena.neonBorder },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  title: { fontSize: 15, fontWeight: '900', color: Arena.text },
  sub: { fontSize: 12, color: Arena.textMuted },
  count: { width: 42, height: 42, borderRadius: 21, borderWidth: 3, borderColor: Arena.neon, alignItems: 'center', justifyContent: 'center' },
  countText: { fontSize: 11, fontWeight: '900', color: Arena.text },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, marginTop: 6, borderRadius: Radius.r12, borderWidth: 1, borderColor: 'transparent', backgroundColor: Arena.cardSoft },
  itemNext: { borderColor: Arena.neonBorder, backgroundColor: Arena.neonSoft },
  itemLocked: { opacity: 0.55 },
  tick: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: Arena.line, alignItems: 'center', justifyContent: 'center' },
  tickNext: { borderColor: Arena.neon },
  tickDone: { borderColor: Arena.success, backgroundColor: Arena.success },
  tickText: { fontSize: 12, fontWeight: '900', color: Arena.textMuted },
  itemTitle: { fontSize: 13, fontWeight: '800', color: Arena.text },
  itemTitleDone: { textDecorationLine: 'line-through', color: Arena.textMuted },
  itemText: { fontSize: 11.5, lineHeight: 15, color: Arena.textMuted },
  hide: { alignSelf: 'center', marginTop: 10 },
  hideText: { fontSize: 12, fontWeight: '700', color: Arena.textSubtle, textDecorationLine: 'underline' },
});
