import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, ChipRow, FormField, Input } from '@ui/primitives';
import { Arena, Spacing } from '@ui/tokens/theme';
import { maskDate } from '@ui/utils/masks';
import { supabase } from '@lib/supabase';
import { Gender } from '@features/auth/registerTypes';
import { registerApi } from '@features/auth/services/registerApi';
import { GENDERS } from './RegisterScreen/options';
import { parseApiError, toIsoDate, validateBirthDate } from './RegisterScreen/registerUtils';
import { enterApp } from '../services/socialAuth';
import { routeAfterSignUp } from '@features/onboarding/afterSignUp';

/** Primeiro acesso pelo Google: o Google não informa nascimento e gênero, que o cadastro exige. */
export function CompleteProfileScreen() {
  const params = useLocalSearchParams<{ name?: string; email?: string }>();
  const router = useRouter();
  const [name, setName] = useState(String(params.name ?? ''));
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const problem = !name.trim() ? 'Informe seu nome.' : validateBirthDate(birthDate) ?? (gender ? null : 'Selecione seu gênero.');
    if (problem) {
      Alert.alert('Atenção', problem);
      return;
    }

    setLoading(true);
    try {
      const { data } = await supabase.auth.getSession();
      const session = data.session;
      if (!session) throw new Error('Sua sessão expirou. Entre com o Google de novo.');
      const email = session.user.email ?? String(params.email ?? '');

      await registerApi.register({ name: name.trim(), email, birthDate: toIsoDate(birthDate), gender: gender as Gender });
      await enterApp({ athleteId: session.user.id, token: session.access_token, name: name.trim(), email }, name.trim());
      await routeAfterSignUp(session.user.id, (href) => router.replace(href as any));
    } catch (error) {
      Alert.alert('Erro', parseApiError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={s.safe} contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
      <Text style={s.title}>Complete seu cadastro</Text>
      <Text style={s.sub}>Falta pouco: precisamos da sua data de nascimento e do gênero para montar os times.</Text>
      {params.email ? <Text style={s.email}>{String(params.email)}</Text> : null}

      <FormField label="Nome">
        <Input value={name} onChangeText={setName} autoCapitalize="words" />
      </FormField>
      <FormField label="Data de nascimento">
        <Input value={birthDate} onChangeText={(v) => setBirthDate(maskDate(v))} placeholder="DD/MM/AAAA" keyboardType="number-pad" maxLength={10} />
      </FormField>
      <FormField label="Gênero">
        <ChipRow options={GENDERS} selectedValue={gender} onSelect={(v: Gender) => setGender(v)} />
      </FormField>

      <View style={{ marginTop: Spacing.md }}>
        <Button title="Concluir cadastro" loading={loading} onPress={() => void submit()} />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Arena.bg },
  page: { padding: Spacing.lg, paddingBottom: 40, gap: 12, maxWidth: 480, width: '100%', alignSelf: 'center' },
  title: { fontSize: 22, fontWeight: '900', color: Arena.text, marginTop: Spacing.lg },
  sub: { fontSize: 14, color: Arena.textMuted },
  email: { fontSize: 13, fontWeight: '800', color: Arena.neon },
});
