import { toIsoDate, validateBirthDate, validatePersonalStep } from './registerUtils';

describe('registerUtils', () => {
  it('validates the birth date and the age range', () => {
    expect(validateBirthDate('')).toBe('Informe sua data de nascimento.');
    expect(validateBirthDate('31/02/1990')).toBe('Data de nascimento inválida.');
    expect(validateBirthDate('01/01/2020')).toBe('Idade deve ser entre 16 e 99 anos.');
    expect(validateBirthDate('15/03/1994')).toBeNull();
  });

  it('converts DD/MM/AAAA to the API format', () => {
    expect(toIsoDate('5/3/1994')).toBe('1994-03-05');
  });

  it('keeps the personal step rules (gender is still required)', () => {
    const base = { name: 'Ana', email: 'ana@x.com', password: 'Bola na rede 10', confirmPassword: 'Bola na rede 10', birthDate: '15/03/1994', gender: '' } as any;
    expect(validatePersonalStep(base)).toBe('Selecione seu gênero.');
    expect(validatePersonalStep({ ...base, gender: 'F' })).toBeNull();
    expect(validatePersonalStep({ ...base, gender: 'F', password: '123456', confirmPassword: '123456' })).toMatch('8 caracteres');
  });
});
