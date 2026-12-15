import { useEffect } from 'react';
import { Redirect, Stack, useRouter, type ErrorBoundaryProps } from 'expo-router';
import { readPendingInvite } from '@features/groups/inviteLink/pendingInvite';
import { useAuthStore } from '@features/auth/useAuthStore';
import { ErrorScreen } from '@ui/composites/ErrorScreen';
import { CelebrationModal } from '@features/onboarding/CelebrationModal';
import { useOnboardingHydration } from '@features/onboarding/ScreenGuide';
import { LoadingScreen } from '@ui/composites/LoadingScreen';
import { Arena } from '@ui/tokens/theme';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return <ErrorScreen onRetry={retry} />;
}

export default function AppLayout() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const router = useRouter();
  useOnboardingHydration();

  // Quem abriu um link de convite antes de entrar volta para ele depois do login/cadastro.
  useEffect(() => {
    if (!isHydrated || !isAuthenticated) return;
    void readPendingInvite().then((invite) => {
      if (invite) router.replace({ pathname: '/convite/[code]', params: { code: invite.code, ...(invite.ref ? { ref: invite.ref } : {}) } } as any);
    });
  }, [isAuthenticated, isHydrated, router]);

  if (!isHydrated) return <LoadingScreen label="Preparando sua conta..." />;
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;

  return (
    <>
    <Stack
      initialRouteName="(tabs)"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: Arena.bg },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ animation: 'none' }} />
      <Stack.Screen name="groups/group-home" options={{ animation: 'none' }} />
      <Stack.Screen name="groups/group-members" options={{ animation: 'none' }} />
      <Stack.Screen name="groups/group-matches" options={{ animation: 'none' }} />
      <Stack.Screen name="groups/group-finance" options={{ animation: 'none' }} />
    </Stack>
    <CelebrationModal />
    </>
  );
}
