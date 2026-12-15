import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Arena, Radius } from '@ui/tokens/theme';
import { STEPS } from './guide';
import { finishOnboarding, useOnboardingStore } from './onboardingStore';

/** "Bola rolando!": fim do passo a passo do primeiro acesso. */
export function CelebrationModal() {
  const router = useRouter();
  const visible = useOnboardingStore((s) => s.celebrate);
  const finish = () => { finishOnboarding(); router.replace('/' as any); };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={finish}>
      <View style={s.backdrop}>
        <View style={s.card}>
          <View style={s.icon}><Ionicons name="trophy" size={32} color={Arena.neon} /></View>
          <Text style={s.title}>Bola rolando!</Text>
          <Text style={s.text}>O grupo está criado, a galera foi chamada e a partida está marcada. Agora é acompanhar quem confirma.</Text>
          <View style={s.list}>
            {STEPS.map((st) => (
              <View key={st.key} style={s.row}>
                <Ionicons name="checkmark-circle" size={18} color={Arena.success} />
                <Text style={s.rowText}>{st.title}</Text>
              </View>
            ))}
          </View>
          <TouchableOpacity style={s.btn} onPress={finish} activeOpacity={0.85} accessibilityRole="button">
            <Text style={s.btnText}>Ver a partida no Início</Text>
          </TouchableOpacity>
          <Text style={s.foot}>Em cada tela nova, uma dica rápida mostra o que dá para fazer ali.</Text>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: 'rgba(2,6,5,0.72)' },
  card: { width: '100%', maxWidth: 420, alignItems: 'center', paddingHorizontal: 20, paddingTop: 26, paddingBottom: 18, borderRadius: 20, backgroundColor: Arena.graphiteElevated, borderWidth: 1, borderColor: Arena.neonBorder },
  icon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: Arena.neonSoft },
  title: { marginTop: 12, fontSize: 22, fontWeight: '900', color: Arena.text },
  text: { marginTop: 6, fontSize: 13, lineHeight: 19, color: Arena.textMuted, textAlign: 'center' },
  list: { alignSelf: 'stretch', gap: 6, marginTop: 14, marginBottom: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 9, paddingHorizontal: 12, borderRadius: Radius.r12, backgroundColor: Arena.card },
  rowText: { fontSize: 13, fontWeight: '800', color: Arena.text },
  btn: { alignSelf: 'stretch', minHeight: 50, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.r16, backgroundColor: Arena.neon },
  btnText: { fontSize: 15, fontWeight: '900', color: Arena.buttonLabelPrimary },
  foot: { marginTop: 12, fontSize: 11.5, color: Arena.textSubtle, textAlign: 'center' },
});
