import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Guarda o convite aberto por quem ainda não estava logado. Depois do login ou do
 * cadastro, o app volta para a página do convite para concluir a entrada no grupo.
 */
const KEY = 'pending_invite';

export interface PendingInvite {
  code: string;
  ref?: string;
}

export async function savePendingInvite(invite: PendingInvite): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(invite)).catch(() => undefined);
}

export async function readPendingInvite(): Promise<PendingInvite | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as PendingInvite) : null;
    return parsed?.code ? parsed : null;
  } catch {
    return null;
  }
}

export async function clearPendingInvite(): Promise<void> {
  await AsyncStorage.removeItem(KEY).catch(() => undefined);
}
