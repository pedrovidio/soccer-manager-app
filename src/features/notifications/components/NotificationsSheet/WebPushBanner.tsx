import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Arena } from '@ui/tokens/theme';
import { enableWebPush, webPushStatus, WebPushStatus } from '../../services/webPush';

import { styles } from './styles';

const BLOCKED_HELP = 'As notificações deste site estão bloqueadas. Toque no cadeado ao lado do endereço (ou em Configurações do site), permita Notificações e abra o app de novo.';

/** Convite para receber as notificações no celular com o PWA fechado (Web Push). */
export function WebPushBanner({ visible }: { visible: boolean }) {
  const [status, setStatus] = useState<WebPushStatus>('unsupported');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!visible) return;
    webPushStatus().then(setStatus).catch(() => setStatus('unsupported'));
  }, [visible]);

  const enable = useCallback(() => {
    // Sem await antes: o pedido de permissão precisa sair no próprio toque.
    const result = enableWebPush();
    setBusy(true);
    result
      .then((next) => {
        if (next === 'on') {
          setStatus('on');
          Alert.alert('Avisos ativados', 'Você vai receber convites e avisos neste aparelho, mesmo com o app fechado.');
        } else if (next === 'blocked') {
          setStatus('blocked');
          Alert.alert('Avisos bloqueados', BLOCKED_HELP);
        } else if (next === 'dismissed') {
          Alert.alert(
            'Permissão não concedida',
            'O navegador não mostrou o pedido ou ele foi fechado. Procure um sininho ou cadeado na barra de endereço, permita Notificações e toque em Ativar de novo.',
          );
        } else {
          setStatus(next);
          Alert.alert('Não foi possível ativar', 'Este navegador não aceita avisos do app.');
        }
      })
      .catch((error: any) => {
        Alert.alert('Não foi possível ativar', error?.response?.data?.error ?? error?.message ?? 'Tente de novo em instantes.');
      })
      .finally(() => setBusy(false));
  }, []);

  if (status === 'off') {
    return (
      <View style={styles.pushBanner}>
        <Ionicons name="notifications-outline" size={20} color={Arena.neon} />
        <Text style={styles.pushText}>Receba convites e avisos no celular, mesmo com o app fechado.</Text>
        <TouchableOpacity style={styles.pushBtn} onPress={enable} disabled={busy} accessibilityRole="button">
          {busy ? <ActivityIndicator size="small" color={Arena.bgDeep} /> : <Text style={styles.pushBtnText}>Ativar</Text>}
        </TouchableOpacity>
      </View>
    );
  }

  if (status === 'blocked') {
    return (
      <View style={styles.pushBanner}>
        <Ionicons name="notifications-off-outline" size={20} color={Arena.neon} />
        <Text style={styles.pushText}>{BLOCKED_HELP}</Text>
      </View>
    );
  }

  if (status === 'needs-install') {
    return (
      <View style={styles.pushBanner}>
        <Ionicons name="phone-portrait-outline" size={20} color={Arena.neon} />
        <Text style={styles.pushText}>
          Para receber avisos no iPhone, adicione o app à Tela de Início: toque em Compartilhar e depois em "Adicionar à Tela de Início".
        </Text>
      </View>
    );
  }

  return null;
}
