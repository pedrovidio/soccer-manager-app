import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Arena } from '@ui/tokens/theme';
import { enableWebPush, webPushStatus, WebPushStatus } from '../../services/webPush';
import { styles } from './styles';

/** Convite para receber as notificações no celular com o PWA fechado (Web Push). */
export function WebPushBanner({ visible }: { visible: boolean }) {
  const [status, setStatus] = useState<WebPushStatus>('unsupported');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!visible) return;
    webPushStatus().then(setStatus).catch(() => setStatus('unsupported'));
  }, [visible]);

  const enable = useCallback(async () => {
    setBusy(true);
    try {
      const next = await enableWebPush();
      setStatus(next);
      if (next === 'blocked') {
        Alert.alert('Avisos bloqueados', 'Libere as notificações deste site nas configurações do navegador para receber os avisos.');
      }
    } catch {
      Alert.alert('Não foi possível ativar', 'Tente de novo em instantes.');
    } finally {
      setBusy(false);
    }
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
