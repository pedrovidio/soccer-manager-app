import { RegisterFormData } from '@features/auth/registerTypes';
import { passwordProblem } from '@features/auth/utils/passwordPolicy';

export function validatePersonalStep(form: RegisterFormData) {
  if (!form.name.trim()) return 'Informe seu nome.';
  if (!form.email.includes('@')) return 'E-mail inválido.';
  const weakPassword = passwordProblem(form.password, { email: form.email });
  if (weakPassword) return weakPassword;
  if (form.password !== form.confirmPassword) return 'As senhas não coincidem.';
  return validateBirthDate(form.birthDate) ?? (form.gender ? null : 'Selecione seu gênero.');
}

/** Data DD/MM/AAAA válida e idade entre 16 e 99 anos. Usada no cadastro e no login com Google. */
export function validateBirthDate(value: string): string | null {
  if (!value.trim()) return 'Informe sua data de nascimento.';

  const parts = value.split('/');
  if (parts.length !== 3) return 'Formato de data inválido. Use DD/MM/AAAA.';
  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const year = parseInt(parts[2], 10);

  const birthDate = new Date(year, month, day);
  if (isNaN(birthDate.getTime()) || birthDate.getFullYear() !== year || birthDate.getMonth() !== month || birthDate.getDate() !== day) {
    return 'Data de nascimento inválida.';
  }

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  if (age < 16 || age > 99) return 'Idade deve ser entre 16 e 99 anos.';
  return null;
}

/** DD/MM/AAAA -> AAAA-MM-DD (formato que a API espera). */
export function toIsoDate(value: string): string {
  const [day, month, year] = value.split('/');
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

export function validateProfileStep(form: RegisterFormData) {
  if (!form.preferredPosition) return 'Selecione sua posição.';
  if (!form.highestLevel) return 'Selecione seu nível.';
  if (!form.yearsPlaying) return 'Selecione há quantos anos joga.';
  if (!form.weeklyFrequency) return 'Selecione sua frequência semanal.';
  return null;
}

export function parseApiError(e: unknown): string {
  const err = e as { response?: { data?: { error?: string; errors?: Array<{ message: string }> } }; message?: string } | null;
  const data = err?.response?.data;
  if (data?.errors?.length) return data.errors.map((x) => x.message).join('\n');
  if (data?.error) return data.error;
  if (err?.message) return err.message;
  return 'Não foi possível completar a operação.';
}

export function addOneHour(time: string) {
  const [hour = 0, minute = 0] = time.split(':').map(Number);
  const nextHour = (hour + 1) % 24;
  return `${String(nextHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}
