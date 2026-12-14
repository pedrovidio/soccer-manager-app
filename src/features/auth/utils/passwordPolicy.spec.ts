import { passwordProblem } from './passwordPolicy';

describe('passwordProblem', () => {
  it('accepts a password with 8+ characters, letters and numbers', () => {
    expect(passwordProblem('bola na rede 10')).toBeNull();
    expect(passwordProblem('Pelada2026', { email: 'ana@exemplo.com' })).toBeNull();
  });

  it('rejects short passwords', () => {
    expect(passwordProblem('abc123')).toMatch('8 caracteres');
  });

  it('requires letters and numbers', () => {
    expect(passwordProblem('somenteletras')).toMatch('letras e números');
    expect(passwordProblem('1234567890123')).toMatch('letras e números');
  });

  it('rejects common passwords regardless of case', () => {
    expect(passwordProblem('Senha123')).toMatch('muito comum');
    expect(passwordProblem('ADMIN123')).toMatch('muito comum');
  });

  it('rejects passwords that contain the e-mail name', () => {
    expect(passwordProblem('lucas.andrade99', { email: 'Lucas.Andrade@exemplo.com' })).toMatch('e-mail');
  });

  it('honors a bigger minimum and the bcrypt limit', () => {
    expect(passwordProblem('abcd1234x', { minLength: 10 })).toMatch('10 caracteres');
    expect(passwordProblem(`a1${'x'.repeat(80)}`)).toMatch('no máximo 72');
  });
});
