import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@ui/primitives';
import { Arena, Spacing } from '@ui/tokens/theme';
import { athleteExists, enterApp, exchangeSocialCode } from '../services/socialAuth';

/** Retorno do login com Google: cria a sessão e decide entre entrar ou completar o cadastro. */
export function SocialCallbackScreen() {
  const params = useLocalSearchParams<{ code?: string; error_description?: string }>();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    if (params.error_description) {
      setError(String(params.error_description));
      return;
    }
    if (!params.code) {
      setError('O login com Google não foi concluído.');
      return;
    }

    void (async () => {
      try {
        const profile = await exchangeSocialCode(String(params.code));
        if (await athleteExists(profile.athleteId, profile.token)) {
          await enterApp(profile);
          router.replace('/');
        } else {
          router.replace({ pathname: '/auth/complete-profile', params: { name: profile.name, email: profile.email } } as any);
        }
      } catch (e: any) {
        setError(e?.message || 'Não foi possível entrar com o Google.');
      }
    })();
  }, [params.code, params.error_description, router]);

  return (
    <View style={s.safe}>
      {error ? (
        <View style={s.box}>
          <Text style={s.title}>Não deu para entrar com o Google</Text>
          <Text style={s.text}>{error}</Text>
          <Button title="Voltar para o login" onPress={() => router.replace('/login')} />
        </View>
      ) : (
        <>
          <ActivityIndicator size="large" color={Arena.neon} />
          <Text style={s.text}>Entrando com o Google...</Text>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Arena.bg, alignItems: 'center', justifyContent: 'center', gap: 12, padding: Spacing.lg },
  box: { width: '100%', maxWidth: 420, gap: 12 },
  title: { fontSize: 18, fontWeight: '900', color: Arena.text, textAlign: 'center' },
  text: { fontSize: 14, color: Arena.textMuted, textAlign: 'center' },
});
