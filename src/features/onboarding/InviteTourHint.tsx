import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Arena, Radius } from '@ui/tokens/theme';
import { nextStep, useOnboardingStore } from './onboardingStore';

/**
 * Passo a passo dentro da folha "Convidar por link" (a folha abre por cima da tela,
 * então o balão vai dentro dela). Antes do envio aponta o WhatsApp; depois, a volta ao grupo.
 */
export function InviteTourHint({ onBackToGroup }: { onBackToGroup: () => void }) {
  const data = useOnboardingStore((s) => s.data);
  const loaded = useOnboardingStore((s) => s.loaded);
  if (!loaded || !data.fresh || !data.tour) return null;
  const next = nextStep(data);
  if (next !== 'invite' && next !== 'match') return null;
  const sent = next === 'match';

  return (
    <View style={s.box}>
      <View style={s.head}>
        <Ionicons name="footsteps-outline" size={13} color={Arena.neon} />
        <Text style={s.headText}>{sent ? 'Passo 2 de 3 · feito' : 'Passo 2 de 3'}</Text>
      </View>
      <Text style={s.title}>{sent ? 'Convite enviado' : 'Mande no WhatsApp'}</Text>
      <Text style={s.text}>
        {sent
          ? 'Quem tocar no link entra no grupo. Agora volte ao grupo para marcar a partida.'
          : 'Toque em "Enviar pelo WhatsApp" e escolha o grupo da pelada. A mensagem já vai pronta, e quem não tem o app cria a conta pelo próprio link.'}
      </Text>
      {sent ? (
        <Pressable style={s.btn} onPress={onBackToGroup} accessibilityRole="button">
          <Text style={s.btnText}>Voltar ao grupo</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  box: { padding: 12, borderRadius: Radius.r12, borderWidth: 1, borderColor: Arena.neonBorder, backgroundColor: Arena.neonSoft },
  head: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headText: { fontSize: 10.5, fontWeight: '900', letterSpacing: 0.8, textTransform: 'uppercase', color: Arena.neon },
  title: { marginTop: 4, fontSize: 14, fontWeight: '900', color: Arena.text },
  text: { marginTop: 3, fontSize: 12.5, lineHeight: 17, color: Arena.textMuted },
  btn: { alignSelf: 'flex-start', marginTop: 10, paddingVertical: 8, paddingHorizontal: 16, borderRadius: Radius.r999, backgroundColor: Arena.neon },
  btnText: { fontSize: 13, fontWeight: '900', color: Arena.buttonLabelPrimary },
});
