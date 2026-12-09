import React, { useEffect } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@features/auth/useAuthStore';
import { Button } from '@ui/primitives';
import { Arena, Radius, Spacing } from '@ui/tokens/theme';
import { inviteLinkApi } from './inviteLinkApi';
import { clearPendingInvite, savePendingInvite } from './pendingInvite';

const money = (v: number) => `R$ ${v.toFixed(2).replace('.', ',')}`;

/** Página aberta pelo link do convite. Funciona sem login (mostra o grupo e leva ao cadastro/login). */
export function InviteLandingScreen() {
  const { code, ref } = useLocalSearchParams<{ code: string; ref?: string }>();
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  const preview = useQuery({
    queryKey: ['invite-preview', code, ref],
    queryFn: () => inviteLinkApi.preview(code, ref),
    enabled: !!code,
    retry: false,
  });

  // Logado: o convite guardado antes do login já foi aproveitado aqui.
  useEffect(() => {
    if (isHydrated && isAuthenticated) void clearPendingInvite();
  }, [isAuthenticated, isHydrated]);

  const join = useMutation({
    mutationFn: () => inviteLinkApi.join(code),
    onSuccess: ({ groupId, outcome }) => {
      if (outcome === 'PENDING') {
        Alert.alert('Pedido enviado', 'Você entra no grupo assim que o admin aprovar.');
        router.replace('/');
        return;
      }
      router.replace({ pathname: '/groups/group-home', params: { groupId } } as any);
    },
    onError: (error: any) => Alert.alert('Erro', error?.response?.data?.error || 'Não foi possível entrar no grupo.'),
  });

  const goAuth = async (path: '/register' | '/login') => {
    await savePendingInvite({ code, ref });
    router.push(path);
  };

  if (preview.isLoading || !isHydrated) {
    return <View style={[s.safe, s.center]}><ActivityIndicator size="large" color={Arena.neon} /></View>;
  }

  if (preview.isError || !preview.data) {
    const status = (preview.error as any)?.response?.status;
    return (
      <ScrollView style={s.safe} contentContainerStyle={s.page}>
        <Brand />
        <View style={s.card}>
          <Ionicons name="unlink-outline" size={34} color={Arena.textMuted} />
          <Text style={s.h2}>{status === 404 ? 'Este link não vale mais' : 'Não foi possível abrir o convite'}</Text>
          <Text style={s.muted}>{status === 404 ? 'O admin do grupo gerou um link novo. Peça o convite atualizado.' : 'Verifique sua conexão e tente de novo.'}</Text>
        </View>
        <Button title="Abrir o app" variant="secondary" onPress={() => router.replace('/')} />
      </ScrollView>
    );
  }

  const g = preview.data;
  return (
    <ScrollView style={s.safe} contentContainerStyle={s.page}>
      <Brand />
      <Text style={s.from}>
        {g.inviterName ? <><Text style={s.fromName}>{g.inviterName}</Text> te convidou para jogar</> : 'Você foi convidado para jogar'}
      </Text>
      <View style={s.card}>
        <View style={s.pitch}><Ionicons name="football" size={28} color={Arena.buttonLabelPrimary} /></View>
        <Text style={s.h1}>{g.name}</Text>
        {g.description ? <Text style={s.muted}>{g.description}</Text> : null}
        <View style={s.facts}>
          <Fact value={String(g.membersCount)} label="membros" />
          <Fact value={money(g.monthlyFee)} label="mensalidade" />
          <Fact value={money(g.spotFee)} label="avulso" />
        </View>
      </View>
      {g.requiresApproval ? (
        <View style={s.hint}>
          <Ionicons name="shield-checkmark-outline" size={16} color={Arena.warning} />
          <Text style={s.hintText}>O admin confirma sua entrada depois que você aceitar.</Text>
        </View>
      ) : null}

      {isAuthenticated ? (
        <View style={s.actions}>
          <Button title={g.requiresApproval ? 'Pedir para entrar' : 'Entrar no grupo'} loading={join.isPending} onPress={() => join.mutate()} />
          <Button title="Agora não" variant="secondary" onPress={() => router.replace('/')} />
        </View>
      ) : (
        <View style={s.actions}>
          <Button title="Criar conta e entrar" onPress={() => void goAuth('/register')} />
          <Button title="Já tenho conta" variant="secondary" onPress={() => void goAuth('/login')} />
        </View>
      )}
    </ScrollView>
  );
}

function Brand() {
  return (
    <View style={s.brand}>
      <Image source={require('../../../../assets/logo.png')} style={s.logo} resizeMode="contain" />
      <Text style={s.brandName}>NÃO FICO SEM JOGAR</Text>
    </View>
  );
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <View style={s.fact}>
      <Text style={s.factValue}>{value}</Text>
      <Text style={s.factLabel}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Arena.bg },
  center: { alignItems: 'center', justifyContent: 'center' },
  page: { padding: Spacing.lg, paddingBottom: 40, gap: 16, alignItems: 'stretch', maxWidth: 480, width: '100%', alignSelf: 'center' },
  brand: { alignItems: 'center', gap: 6, marginTop: 8 },
  logo: { width: 56, height: 56 },
  brandName: { fontSize: 13, fontWeight: '900', letterSpacing: 1, color: Arena.text },
  from: { textAlign: 'center', fontSize: 14, color: Arena.textMuted },
  fromName: { color: Arena.text, fontWeight: '800' },
  card: { alignItems: 'center', gap: 8, padding: 18, borderRadius: Radius.r16, backgroundColor: Arena.card, borderWidth: 1, borderColor: Arena.neonBorder },
  pitch: { width: 52, height: 52, borderRadius: 16, backgroundColor: Arena.neon, alignItems: 'center', justifyContent: 'center' },
  h1: { fontSize: 22, fontWeight: '900', color: Arena.text, textAlign: 'center' },
  h2: { fontSize: 19, fontWeight: '900', color: Arena.text, textAlign: 'center' },
  muted: { fontSize: 13, color: Arena.textMuted, textAlign: 'center' },
  facts: { flexDirection: 'row', alignSelf: 'stretch', marginTop: 6, paddingTop: 10, borderTopWidth: 1, borderTopColor: Arena.line },
  fact: { flex: 1, alignItems: 'center' },
  factValue: { fontSize: 16, fontWeight: '900', color: Arena.text },
  factLabel: { fontSize: 11, color: Arena.textMuted },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: Radius.r12, backgroundColor: Arena.warningBg },
  hintText: { flex: 1, fontSize: 12, fontWeight: '700', color: Arena.warning },
  actions: { gap: 10 },
});
