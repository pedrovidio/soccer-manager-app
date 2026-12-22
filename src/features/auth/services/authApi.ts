import {
  LoginPayload,
  LoginResponse,
  PasswordResetResponse,
  RequestPasswordResetPayload,
  ResetPasswordPayload,
} from '../authTypes';
import { clearSupabaseAuthSession, supabase } from '@lib/supabase';

/** Cadastro com e-mail que já tem conta, com outra senha ou criada pelo "Entrar com Google". */
export const EMAIL_ALREADY_REGISTERED_MESSAGE =
  'Este e-mail já tem uma conta. Volte e entre com ele (pelo botão do Google, se foi assim que você se cadastrou) ou use "Esqueci minha senha".';

export const authApi = {
  login: async (payload: LoginPayload): Promise<LoginResponse> => {
    const { data, error } = await supabase.auth.signInWithPassword(payload);
    if (error) throw error;
    if (!data.session || !data.user) throw new Error('Supabase session was not created');

    return {
      token: data.session.access_token,
      athleteId: data.user.id,
      name: data.user.user_metadata?.['name'] ?? data.user.email ?? '',
      plan: 'FREE',
      planExpiresAt: null,
    };
  },

  signUp: async (payload: LoginPayload & { name: string }): Promise<LoginResponse> => {
    const { data, error } = await supabase.auth.signUp({
      email: payload.email,
      password: payload.password,
      options: { data: { name: payload.name } },
    });
    if (error) {
      if (isAlreadyRegisteredError(error)) {
        // O e-mail já tem login (ex.: cadastro que parou no meio): tenta entrar com a mesma senha.
        try {
          return await authApi.login({ email: payload.email, password: payload.password });
        } catch {
          throw new Error(EMAIL_ALREADY_REGISTERED_MESSAGE);
        }
      }
      throw error;
    }
    if (!data.session || !data.user) {
      throw new Error('Confirme seu e-mail antes de concluir o cadastro.');
    }

    return {
      token: data.session.access_token,
      athleteId: data.user.id,
      name: payload.name,
      plan: 'FREE',
      planExpiresAt: null,
    };
  },

  logout: async () => {
    const { error } = await supabase.auth.signOut();
    if (error && !/invalid refresh token|refresh token not found/i.test(error.message)) throw error;
    if (error) await clearSupabaseAuthSession();
    return null;
  },

  requestPasswordReset: async (payload: RequestPasswordResetPayload): Promise<PasswordResetResponse> => {
    const { error } = await supabase.auth.resetPasswordForEmail(payload.email);
    if (error) throw error;

    return { success: true };
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<PasswordResetResponse> => {
    const { data, error: verifyError } = await supabase.auth.verifyOtp({
      email: payload.email,
      token: payload.tokenOrCode,
      type: 'recovery',
    });
    if (verifyError) throw verifyError;
    if (!data.session) throw new Error('Recovery session was not created');

    const { error: updateError } = await supabase.auth.updateUser({ password: payload.newPassword });
    if (updateError) throw updateError;

    return { success: true };
  },
};

function isAlreadyRegisteredError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return /already registered|already exists|user exists|email.*registered/i.test(message);
}
