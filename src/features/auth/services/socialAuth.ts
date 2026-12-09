import { Platform } from 'react-native';
import * as Linking from 'expo-linking';
import * as SecureStore from 'expo-secure-store';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@lib/supabase';
import { setMemoryToken } from '@lib/httpClient';
import { useAuthStore } from '@features/auth/useAuthStore';
import { athleteApi } from '@features/athletes/services/athleteApi';

/**
 * Login com Google pelo Supabase (OAuth com PKCE).
 * O Google devolve para /auth/callback com ?code=..., que vira uma sessão do Supabase.
 * - Web (pwa): volta para <site>/auth/callback.
 * - Celular: volta para soccer-manager://auth/callback (abre o app).
 * As duas URLs precisam estar em Authentication > URL Configuration > Redirect URLs no Supabase.
 */
export function socialRedirectUrl(): string {
  if (Platform.OS === 'web' && typeof window !== 'undefined') return `${window.location.origin}/auth/callback`;
  return Linking.createURL('auth/callback');
}

export async function startGoogleSignIn(): Promise<void> {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: socialRedirectUrl(), skipBrowserRedirect: true },
  });
  if (error) throw error;
  if (!data.url) throw new Error('Não foi possível abrir o login do Google.');

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.location.assign(data.url);
    return;
  }
  await Linking.openURL(data.url);
}

export interface SocialProfile {
  athleteId: string;
  token: string;
  name: string;
  email: string;
}

function toProfile(session: Session): SocialProfile {
  const meta = session.user.user_metadata ?? {};
  return {
    athleteId: session.user.id,
    token: session.access_token,
    name: String(meta['full_name'] ?? meta['name'] ?? ''),
    email: session.user.email ?? '',
  };
}

// O código do Google só pode ser trocado uma vez. A tela de retorno pode ser montada
// mais de uma vez (ex.: o layout raiz se recria ao carregar o tema); todas usam a mesma troca.
const exchanges = new Map<string, Promise<SocialProfile>>();

/** Troca o código do callback pela sessão do Supabase. */
export function exchangeSocialCode(code: string): Promise<SocialProfile> {
  const pending = exchanges.get(code);
  if (pending) return pending;

  const run = (async () => {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.session) return toProfile(data.session);

    // A troca pode já ter sido feita (código consumido); se a sessão existe, segue com ela.
    const { data: current } = await supabase.auth.getSession();
    if (current.session) return toProfile(current.session);
    throw error ?? new Error('Sessão não criada.');
  })();

  exchanges.set(code, run);
  return run;
}

/** Já existe atleta para essa conta? (primeiro acesso pelo Google precisa completar o cadastro) */
export async function athleteExists(athleteId: string, token: string): Promise<boolean> {
  setMemoryToken(token);
  try {
    await athleteApi.dashboard(athleteId);
    return true;
  } catch (error: any) {
    if (error?.response?.status === 404) return false;
    throw error;
  }
}

/** Marca o usuário como logado no app (mesmo efeito do login por e-mail). */
export async function enterApp(profile: SocialProfile, name?: string): Promise<void> {
  const displayName = name || profile.name || profile.email;
  setMemoryToken(profile.token);
  await Promise.all([
    SecureStore.setItemAsync('athlete_id', profile.athleteId),
    SecureStore.setItemAsync('athlete_name', displayName),
    SecureStore.setItemAsync('has_assessment', 'false'),
  ]);
  useAuthStore.setState({
    token: profile.token,
    athleteId: profile.athleteId,
    name: displayName,
    plan: 'FREE',
    planExpiresAt: null,
    hasCompletedAssessment: false,
    isAuthenticated: true,
  });
}
