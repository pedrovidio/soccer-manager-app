/**
 * Regra de senha forte, igual em todas as aplicações (app, PWA, servidor e portais).
 * Pelo menos 8 caracteres, com letra e número; não pode ser uma senha comum nem conter o e-mail.
 * O limite de 72 vem do bcrypt, que ignora o que passa disso.
 */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72;
export const PASSWORD_RULES_HINT = 'Mínimo de 8 caracteres, com letras e números.';

const COMMON_PASSWORDS = new Set([
  '12345678', '123456789', '1234567890', '87654321', '11111111', '00000000', '12341234', '11223344',
  'password', 'password1', 'password123', 'passw0rd', 'senha123', 'senha1234', 'senha12345', 'minhasenha1',
  'qwerty123', 'qwertyuiop', 'abc12345', 'abcd1234', 'a1b2c3d4', 'asdf1234', 'iloveyou1', 'admin123', 'admin1234',
  'mudar123', 'teste123', 'teste1234', 'futebol10', 'futebol123', 'flamengo1', 'corinthians1', 'palmeiras1',
  'naoficosemjogar', 'naoficosemjogar1', 'naoficosemjogar123', 'pelada123',
]);

/** Devolve a mensagem do primeiro problema da senha, ou null se ela estiver boa. */
export function passwordProblem(password: string, options: { email?: string | undefined; minLength?: number } = {}): string | null {
  const minLength = options.minLength ?? PASSWORD_MIN_LENGTH;
  if (password.length < minLength) return `A senha precisa ter pelo menos ${minLength} caracteres.`;
  if (password.length > PASSWORD_MAX_LENGTH) return `A senha pode ter no máximo ${PASSWORD_MAX_LENGTH} caracteres.`;
  if (!/\p{L}/u.test(password) || !/\d/.test(password)) return 'A senha precisa ter letras e números.';
  if (/^(.)\1+$/.test(password) || COMMON_PASSWORDS.has(password.toLowerCase())) {
    return 'Essa senha é muito comum. Escolha outra.';
  }
  const emailName = options.email?.split('@')[0]?.trim().toLowerCase() ?? '';
  if (emailName.length >= 4 && password.toLowerCase().includes(emailName)) return 'A senha não pode conter o seu e-mail.';
  return null;
}
