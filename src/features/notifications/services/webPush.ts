/** Fora da web o push vem do Expo (pushNotifications.ts). A versão do navegador está em webPush.web.ts. */
export type WebPushStatus = 'unsupported' | 'needs-install' | 'off' | 'on' | 'blocked';

export async function webPushStatus(): Promise<WebPushStatus> {
  return 'unsupported';
}

export async function enableWebPush(): Promise<WebPushStatus> {
  return 'unsupported';
}

export async function syncWebPushSubscription(): Promise<void> {}

export async function disableWebPush(): Promise<void> {}
