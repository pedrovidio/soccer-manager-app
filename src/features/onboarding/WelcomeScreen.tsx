import React, { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@features/auth/useAuthStore';
import { Arena, Radius } from '@ui/tokens/theme';
import { STEPS } from './guide';
import { dismissFirstSteps, setTour } from './onboardingStore';

const WHATSAPP_GREEN = '#25D366';

/** Primeiro acesso: abre logo depois do cadastro. */
export function WelcomeScreen() {
  const router = useRouter();
  const name = useAuthStore((s) => s.name) ?? '';
  const first = name.trim().split(' ')[0] || 'craque';
  const [invited, setInvited] = useState(false);

  const start = () => {
    setTour(true);
    router.replace('/' as any);
    router.push('/groups/create-group' as any);
  };
  const later = () => { setTour(false); router.replace('/' as any); };
  const justPlay = () => { setInvited(false); dismissFirstSteps(); router.replace('/' as any); };

  return (
    <View style={s.safe}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.hero}>
          <Image source={require('../../../assets/images/logo.png')} style={s.logo} resizeMode="contain" accessibilityIgnoresInvertColors />
          <Text style={s.h1}>Bem-vindo, {first}!</Text>
          <Text style={s.lead}>Em 3 passos a sua pelada sai do grupo do WhatsApp e passa a rodar no app: presença, times e caixa.</Text>
        </View>

        {STEPS.map((st, i) => (
          <View key={st.key} style={s.step}>
            <View style={s.num}><Text style={s.numText}>{i + 1}</Text></View>
            <View style={[s.stepIc, st.key === 'invite' && s.stepIcWa]}>
              <Ionicons name={st.icon as any} size={21} color={st.key === 'invite' ? WHATSAPP_GREEN : Arena.neon} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.stepTitle}>{st.title}</Text>
              <Text style={s.stepText}>{st.text}</Text>
            </View>
          </View>
        ))}

        <View style={s.timeRow}>
          <Ionicons name="time-outline" size={13} color={Arena.textSubtle} />
          <Text style={s.time}>Uns 3 minutos. Dá para parar e continuar depois pelo Início.</Text>
        </View>

        <TouchableOpacity style={s.primary} onPress={start} activeOpacity={0.85} accessibilityRole="button">
          <Ionicons name="arrow-forward" size={18} color={Arena.buttonLabelPrimary} />
          <Text style={s.primaryText}>Começar pelo grupo</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.alt} onPress={() => setInvited(true)} activeOpacity={0.8} accessibilityRole="button">
          <Ionicons name="mail-unread-outline" size={22} color={Arena.neon} />
          <View style={{ flex: 1 }}>
            <Text style={s.altTitle}>Fui convidado para uma pelada</Text>
            <Text style={s.altText}>Não organizo, só quero jogar</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={Arena.textSubtle} />
        </TouchableOpacity>

        <Pressable onPress={later} hitSlop={8} style={s.skip} accessibilityRole="button">
          <Text style={s.skipText}>Agora não, quero explorar o app</Text>
        </Pressable>
      </ScrollView>

      <Modal visible={invited} transparent animationType="slide" onRequestClose={() => setInvited(false)}>
        <Pressable style={s.backdrop} onPress={() => setInvited(false)}>
          <Pressable style={s.sheet} onPress={(e) => e.stopPropagation()}>
            <View style={s.handle} />
            <View style={s.sheetTop}>
              <View style={[s.stepIc, s.stepIcWa]}><Ionicons name="logo-whatsapp" size={21} color={WHATSAPP_GREEN} /></View>
              <Text style={s.sheetTitle}>Entre pelo link do convite</Text>
            </View>
            <Text style={s.sheetText}>Quem organiza manda um link no WhatsApp. Abra o link neste celular e você entra direto no grupo, já com a sua conta.</Text>
            <Text style={s.sheetMuted}>Ainda não recebeu? Peça o link para quem organiza. Enquanto isso, dá para procurar vaga avulsa em "Buscar jogos".</Text>
            <TouchableOpacity style={s.primary} onPress={justPlay} activeOpacity={0.85} accessibilityRole="button">
              <Text style={s.primaryText}>Ir para o Início</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Arena.bg },
  content: { padding: 16, paddingBottom: 32, gap: 10, maxWidth: 520, width: '100%', alignSelf: 'center' },
  hero: { alignItems: 'center', gap: 10, marginTop: 18, marginBottom: 8 },
  logo: { width: 72, height: 72, borderRadius: 18 },
  h1: { marginTop: 6, fontSize: 24, fontWeight: '900', color: Arena.text, textAlign: 'center' },
  lead: { fontSize: 14, lineHeight: 20, color: Arena.textMuted, textAlign: 'center', maxWidth: 320 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: Radius.r16, backgroundColor: Arena.card, borderWidth: 1, borderColor: Arena.line },
  num: { position: 'absolute', top: -7, left: -5, width: 20, height: 20, borderRadius: 10, backgroundColor: Arena.neon, alignItems: 'center', justifyContent: 'center' },
  numText: { fontSize: 11, fontWeight: '900', color: Arena.buttonLabelPrimary },
  stepIc: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: Arena.neonSoft },
  stepIcWa: { backgroundColor: 'rgba(37,211,102,0.14)' },
  stepTitle: { fontSize: 14, fontWeight: '800', color: Arena.text },
  stepText: { marginTop: 2, fontSize: 12, lineHeight: 16, color: Arena.textMuted },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 2 },
  time: { fontSize: 12, color: Arena.textSubtle },
  primary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 52, marginTop: 8, borderRadius: Radius.r16, backgroundColor: Arena.neon },
  primaryText: { fontSize: 16, fontWeight: '900', color: Arena.buttonLabelPrimary },
  alt: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: Radius.r12, borderWidth: 1, borderColor: Arena.line, backgroundColor: Arena.cardSoft },
  altTitle: { fontSize: 13, fontWeight: '800', color: Arena.text },
  altText: { fontSize: 11.5, color: Arena.textMuted },
  skip: { alignSelf: 'center', padding: 6 },
  skipText: { fontSize: 13, fontWeight: '700', color: Arena.textMuted, textDecorationLine: 'underline' },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 26, borderTopLeftRadius: Radius.r16, borderTopRightRadius: Radius.r16, backgroundColor: Arena.graphiteElevated, width: '100%', maxWidth: 520, alignSelf: 'center' },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: Arena.line, marginBottom: 8 },
  sheetTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 8 },
  sheetTitle: { flex: 1, fontSize: 17, fontWeight: '900', color: Arena.text },
  sheetText: { fontSize: 13, lineHeight: 19, color: Arena.text, marginBottom: 10 },
  sheetMuted: { fontSize: 12, lineHeight: 18, color: Arena.textMuted },
});
