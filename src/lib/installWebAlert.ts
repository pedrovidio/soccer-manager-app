import { Alert, Platform, type AlertButton } from 'react-native';

/**
 * No navegador (pwa), o Alert.alert do React Native não mostra nada, então confirmações
 * como "Sair", "Excluir conta" ou "Gerar novo link" não funcionavam.
 * Aqui ele passa a usar as caixas do próprio navegador:
 * - sem botões ou com um botão: window.alert e, ao fechar, executa o botão;
 * - com Cancelar + ação: window.confirm; OK executa a ação, Cancelar executa o cancelamento.
 * No celular nada muda.
 */
export function webAlert(title: string, message?: string, buttons?: AlertButton[]): void {
  const text = [title, message].filter(Boolean).join('\n\n');
  const list = buttons ?? [];

  if (list.length <= 1) {
    window.alert(text);
    list[0]?.onPress?.();
    return;
  }

  const cancel = list.find((b) => b.style === 'cancel');
  // A ação é o último botão que não é de cancelar (ex.: "Sair", "Excluir", "Gerar novo").
  const action = [...list].reverse().find((b) => b !== cancel) ?? list[list.length - 1];

  if (window.confirm(text)) action.onPress?.();
  else cancel?.onPress?.();
}

if (Platform.OS === 'web' && typeof window !== 'undefined') {
  Alert.alert = webAlert as typeof Alert.alert;
}
