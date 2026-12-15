import React, { useCallback } from 'react';
import { ActivityIndicator, Alert, Linking, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@features/auth/useAuthStore';
import { AthleteAvatar } from '@features/athletes/components/AthleteAvatar/AthleteAvatar';
import { queryKeys } from '@lib/queryKeys';
import { Arena, Radius, Spacing } from '@ui/tokens/theme';
import { inviteLinkApi } from './inviteLinkApi';
import { useRouter } from 'expo-router';
import { InviteTourHint } from '@features/onboarding/InviteTourHint';
import { completeStep } from '@features/onboarding/onboardingStore';
import { buildInviteUrl, inviteBaseUrl, inviteMessage, whatsappShareUrl } from './inviteLinkUrl';

const WHATSAPP_GREEN = '#25D366';

type Props = {
  groupId: string;
  groupName: string;
  visible: boolean;
  onClose: () => void;
};

const keys = {
  link: (groupId: string) => ['invite-link', groupId] as const,
  requests: (groupId: string) => ['join-requests', groupId] as const,
};

/** Hook para o ícone do header mostrar quantos pedidos esperam aprovação. */
export function useJoinRequestsCount(groupId: string) {
  const { data } = useQuery({
    queryKey: keys.requests(groupId),
    queryFn: () => inviteLinkApi.listRequests(groupId),
    enabled: !!groupId,
    staleTime: 30_000,
  });
  return data?.length ?? 0;
}

export function InviteLinkSheet({ groupId, groupName, visible, onClose }: Props) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const athleteId = useAuthStore((s) => s.athleteId);
  const base = inviteBaseUrl();

  const link = useQuery({ queryKey: keys.link(groupId), queryFn: () => inviteLinkApi.get(groupId), enabled: visible && !!groupId });
  const requests = useQuery({ queryKey: keys.requests(groupId), queryFn: () => inviteLinkApi.listRequests(groupId), enabled: visible && !!groupId });

  const onError = (error: any) => Alert.alert('Erro', error?.response?.data?.error || 'Não foi possível concluir. Tente de novo.');
  const approval = useMutation({
    mutationFn: (value: boolean) => inviteLinkApi.setApproval(groupId, value),
    onSuccess: (data) => queryClient.setQueryData(keys.link(groupId), data),
    onError,
  });
  const regenerate = useMutation({
    mutationFn: () => inviteLinkApi.regenerate(groupId),
    onSuccess: (data) => queryClient.setQueryData(keys.link(groupId), data),
    onError,
  });
  const respond = useMutation({
    mutationFn: ({ id, approve }: { id: string; approve: boolean }) => inviteLinkApi.respond(groupId, id, approve),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: keys.requests(groupId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.groupHome(groupId) });
    },
    onError,
  });

  const url = link.data && base ? buildInviteUrl(base, link.data.code, athleteId) : null;

  const sendWhatsApp = useCallback(() => {
    if (!url) return;
    completeStep('invite');
    Linking.openURL(whatsappShareUrl(inviteMessage(groupName, url))).catch(() =>
      Alert.alert('WhatsApp', 'Não foi possível abrir o WhatsApp neste aparelho.'),
    );
  }, [groupName, url]);

  const confirmRegenerate = useCallback(() => {
    Alert.alert('Gerar novo link?', 'O link atual para de funcionar. Quem ainda não entrou vai precisar do link novo.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Gerar novo', style: 'destructive', onPress: () => regenerate.mutate() },
    ]);
  }, [regenerate]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose}>
        <Pressable style={s.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={s.handle} />
          <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
            <View style={s.top}>
              <View style={s.icon}><Ionicons name="link-outline" size={20} color={Arena.neon} /></View>
              <Text style={s.title}>Convidar por link</Text>
            </View>

            <InviteTourHint onBackToGroup={() => { onClose(); router.back(); }} />

            {link.isLoading ? (
              <ActivityIndicator color={Arena.neon} style={{ marginVertical: 24 }} />
            ) : link.isError || !link.data ? (
              <Text style={s.error}>Não foi possível carregar o link de convite.</Text>
            ) : (
              <>
                <View style={s.linkBox}>
                  <Text style={s.linkText} numberOfLines={1} selectable>{url ?? `Código: ${link.data.code}`}</Text>
                </View>
                {!base ? <Text style={s.warn}>O endereço do link ainda não foi configurado (EXPO_PUBLIC_INVITE_BASE_URL).</Text> : null}

                <View style={s.switchRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.switchLabel}>Aprovar antes de entrar</Text>
                    <Text style={s.switchDesc}>{link.data.requiresApproval ? 'Você confirma cada pessoa que chegar pelo link' : 'Quem abrir o link entra direto no grupo'}</Text>
                  </View>
                  <Switch
                    value={link.data.requiresApproval}
                    onValueChange={(v) => approval.mutate(v)}
                    disabled={approval.isPending}
                    trackColor={{ true: Arena.neon, false: Arena.line }}
                    accessibilityLabel="Aprovar antes de entrar"
                  />
                </View>

                <TouchableOpacity style={[s.wa, !url && s.disabled]} onPress={sendWhatsApp} disabled={!url} accessibilityRole="button">
                  <Ionicons name="logo-whatsapp" size={20} color="#06240F" />
                  <Text style={s.waText}>Enviar pelo WhatsApp</Text>
                </TouchableOpacity>

                <TouchableOpacity style={s.renew} onPress={confirmRegenerate} disabled={regenerate.isPending} accessibilityRole="button">
                  <Ionicons name="refresh-outline" size={14} color={Arena.textSubtle} />
                  <Text style={s.renewText}>{regenerate.isPending ? 'Gerando...' : 'Gerar novo link (o atual para de funcionar)'}</Text>
                </TouchableOpacity>
              </>
            )}

            {requests.data && requests.data.length > 0 ? (
              <View style={s.requests}>
                <Text style={s.eyebrow}>Pedidos para entrar ({requests.data.length})</Text>
                {requests.data.map((r) => (
                  <View key={r.id} style={s.reqRow}>
                    <AthleteAvatar size="md" name={r.athleteName} photoUrl={r.photoUrl} stickerPhotoUrl={r.stickerPhotoUrl} overall={r.overall} />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={s.reqName} numberOfLines={1}>{r.athleteName}</Text>
                      <Text style={s.reqSub}>Chegou pelo link</Text>
                    </View>
                    <TouchableOpacity style={s.approve} onPress={() => respond.mutate({ id: r.id, approve: true })} disabled={respond.isPending} accessibilityLabel={`Aprovar ${r.athleteName}`}>
                      <Ionicons name="checkmark" size={14} color={Arena.buttonLabelPrimary} />
                      <Text style={s.approveText}>Aprovar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.reject} onPress={() => respond.mutate({ id: r.id, approve: false })} disabled={respond.isPending} accessibilityLabel={`Recusar ${r.athleteName}`}>
                      <Ionicons name="close" size={14} color={Arena.text} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ) : null}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: Arena.graphiteElevated, borderTopLeftRadius: Radius.r24, borderTopRightRadius: Radius.r24, maxHeight: '88%' },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Arena.line, alignSelf: 'center', marginTop: 10 },
  content: { padding: Spacing.lg, paddingBottom: 32, gap: 12 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { width: 38, height: 38, borderRadius: 12, backgroundColor: Arena.neonSoft, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '900', color: Arena.text },
  error: { color: Arena.error, fontSize: 13, fontWeight: '700' },
  warn: { color: Arena.warning, fontSize: 12, fontWeight: '700' },
  linkBox: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: Radius.r12, backgroundColor: Arena.cardSoft, borderWidth: 1, borderStyle: 'dashed', borderColor: Arena.neonBorder },
  linkText: { fontSize: 13, fontWeight: '800', color: Arena.text },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: Radius.r12, backgroundColor: Arena.cardSoft },
  switchLabel: { fontSize: 13, fontWeight: '800', color: Arena.text },
  switchDesc: { fontSize: 11, color: Arena.textMuted, marginTop: 2 },
  wa: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 50, borderRadius: Radius.r16, backgroundColor: WHATSAPP_GREEN },
  waText: { fontSize: 15, fontWeight: '900', color: '#06240F' },
  disabled: { opacity: 0.5 },
  renew: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 4 },
  renewText: { fontSize: 12, fontWeight: '800', color: Arena.textSubtle },
  requests: { borderTopWidth: 1, borderTopColor: Arena.line, paddingTop: 12, gap: 10 },
  eyebrow: { fontSize: 11, fontWeight: '900', letterSpacing: 1.2, textTransform: 'uppercase', color: Arena.textMuted },
  reqRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  reqName: { fontSize: 14, fontWeight: '800', color: Arena.text },
  reqSub: { fontSize: 11, color: Arena.textMuted },
  approve: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 7, borderRadius: Radius.r999, backgroundColor: Arena.neon },
  approveText: { fontSize: 12, fontWeight: '900', color: Arena.buttonLabelPrimary },
  reject: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: Arena.cardSoft, borderWidth: 1, borderColor: Arena.line },
});
