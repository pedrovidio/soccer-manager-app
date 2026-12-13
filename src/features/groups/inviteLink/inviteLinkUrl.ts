import { Platform } from 'react-native';

/**
 * Endereço público onde a página do convite abre (a versão web do app).
 * - Web (pwa): o próprio endereço do site.
 * - Celular: EXPO_PUBLIC_INVITE_BASE_URL (https://app.naoficosemjogar.com.br, em eas.json). Sem ele, não há link para enviar.
 */
export function inviteBaseUrl(): string | null {
  const fromEnv = process.env.EXPO_PUBLIC_INVITE_BASE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/+$/, '');
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.origin) return window.location.origin;
  return null;
}

/** Link do convite. `ref` é o admin que compartilhou: a página mostra "Fulano te convidou". */
export function buildInviteUrl(base: string, code: string, ref?: string | null): string {
  const url = `${base}/convite/${encodeURIComponent(code)}`;
  return ref ? `${url}?ref=${encodeURIComponent(ref)}` : url;
}

export function inviteMessage(groupName: string, url: string): string {
  return `Bora jogar? ⚽ Te convidei pro grupo *${groupName}* no Não Fico Sem Jogar.\nEntra por aqui: ${url}`;
}

/** Abre o WhatsApp (app ou web) com a mensagem pronta; a pessoa só escolhe o contato. */
export function whatsappShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
